import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
import { createClient } from '@supabase/supabase-js'
import { generateText } from 'ai'
import { getGeminiModel } from '@/lib/gemini/conversation'

// This cron runs weekly (Sunday 2am) via Vercel Cron
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(req: Request) {
  try {
    // Verify cron secret in production
    const authHeader = req.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: users } = await supabase.from('users').select('id, name')
    if (!users) return NextResponse.json({ success: true, processed: 0 })

    let processedCount = 0

    for (const user of users) {
      const { data: memories } = await supabase
        .from('episodic_memory')
        .select('content, category')
        .eq('user_id', user.id)
        .eq('is_current', true)
      
      if (!memories || memories.length === 0) continue

      const bulletPoints = memories.map(m => `- [${m.category || 'General'}] ${m.content}`).join('\n')

      const { text: summary } = await generateText({
        model: getGeminiModel(),
        system: `You are SabiOS, an advanced personal OS. Condense the user's weekly memories into a cohesive narrative summary (2-3 paragraphs max). Focus on growth, key events, and recurring themes. Keep the tone sharp, observant, and warm. Use their name if appropriate.`,
        prompt: `Create a weekly memory summary for ${user.name || 'the user'}.\n\nRaw episodic memories from this week:\n${bulletPoints}`
      })

      const today = new Date().toISOString().split('T')[0]

      // Insert summary
      await supabase.from('memory_summaries').insert({
        user_id: user.id,
        period: `weekly-${today}`,
        summary_text: summary
      })

      // Mark episodic memories as archived 
      await supabase
        .from('episodic_memory')
        .update({ is_current: false })
        .eq('user_id', user.id)
        .eq('is_current', true)

      processedCount++
    }

    return NextResponse.json({ success: true, processed: processedCount })

  } catch (error: unknown) {
    console.error('[CRON weekly-summary] Error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
