import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export const dynamic = 'force-dynamic'

const SUMMARY_PROMPT = `
Compress this week's memory entries for a personal AI system.
Write one paragraph per life area. Be specific — include names, outcomes, patterns.
Discard resolved or trivial items. Max 60 words per area. Only active areas.
Return JSON: { "summaries": [{ "category": string, "text": string }] }
`

export async function POST(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll() {} } }
  )

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const { data: users } = await supabase.from('users').select('id').lt('created_at', weekAgo)
  if (!users) return NextResponse.json({ processed: 0 })

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
  let processed = 0

  for (const user of users) {
    try {
      const { data: memories } = await supabase
        .from('episodic_memory').select('content, category, importance')
        .eq('user_id', user.id).eq('is_current', true)
        .lt('created_at', weekAgo).order('importance', { ascending: false }).limit(100)

      if (!memories || memories.length === 0) continue

      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [{ text: `${SUMMARY_PROMPT}\n\n${memories.map(m => `[${m.category}] ${m.content}`).join('\n')}` }],
        }],
      })

      const parsed = JSON.parse(result.response.text().replace(/```json\n?/g, '').replace(/```/g, '').trim())
      const summaryText = parsed.summaries
        .map((s: { category: string; text: string }) => `[${s.category}] ${s.text}`)
        .join('\n\n')

      const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const weekEnd = new Date().toISOString().split('T')[0]

      await supabase.from('memory_summaries').insert({
        user_id: user.id, period_type: 'weekly',
        period_start: weekStart, period_end: weekEnd,
        summary_text: summaryText,
      })

      // Archive old memories
      await supabase.from('episodic_memory')
        .update({ is_current: false })
        .eq('user_id', user.id).eq('is_current', true).lt('created_at', weekAgo)

      processed++
    } catch (error) {
      console.error(`[WEEKLY SUMMARY] Failed for user ${user.id}:`, error)
    }
  }

  return NextResponse.json({ processed, total: users.length })
}
