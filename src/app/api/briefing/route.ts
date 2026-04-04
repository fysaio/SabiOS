import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
import { createClient } from '@supabase/supabase-js'
import { buildMemoryPackage } from '@/lib/memory/assembler'
import { getTodayEvents } from '@/lib/calendar/google'
import { generateObject } from 'ai'
import { getGeminiModel } from '@/lib/gemini/conversation'
import { z } from 'zod'

const getSupabaseClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

/**
 * GET /api/briefing
 * Returns a pre-generated morning briefing for the authenticated user.
 * Called by the chat page on load to display a morning summary.
 */
export async function GET(req: Request) {
  const supabase = getSupabaseClient()
  try {
    // In cron context there's no auth header, so we accept a userId query param
    const url = new URL(req.url)
    const userId = url.searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Check if a briefing already exists for today
    const today = new Date().toISOString().split('T')[0]
    const { data: existing } = await supabase
      .from('memory_summaries')
      .select('*')
      .eq('user_id', userId)
      .eq('period', `daily-${today}`)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ briefing: existing.summary_text, cached: true })
    }

    // Generate fresh briefing
    const [memory, calendarEvents] = await Promise.all([
      buildMemoryPackage(userId),
      getTodayEvents()
    ])

    const { object: briefing } = await generateObject({
      model: getGeminiModel(),
      system: `You are SabiOS generating a morning briefing. Be warm, concise, and actionable. 
Address the user by name. Reference yesterday's context if available. 
Highlight today's calendar events, pending tasks, and any follow-ups.
Tone: confident friend, not a robot assistant.`,
      prompt: `Generate a morning briefing for ${memory.user.name}.

TODAY'S DATE: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}

MEMORY PACKAGE:
${JSON.stringify(memory, null, 2)}

CALENDAR EVENTS:
${JSON.stringify(calendarEvents)}

YESTERDAY'S SUMMARY:
${memory.recent?.yesterday_summary || 'No data from yesterday'}

OPEN TASKS:
${JSON.stringify(memory.today?.priorities || [])}

CARRIED ITEMS:
${JSON.stringify(memory.recent?.carried_items || [])}`,
      schema: z.object({
        greeting: z.string().describe('One-line personalized greeting'),
        summary: z.string().describe('2-3 sentence summary of what matters today'),
        top_priorities: z.array(z.string()).describe('Top 3 things to focus on'),
        calendar_highlight: z.string().optional().describe('Key calendar event if any'),
        followup_reminder: z.string().optional().describe('Any pending follow-up with a person'),
        motivation: z.string().describe('One short motivational or encouraging line')
      })
    })

    const briefingText = [
      briefing.greeting,
      '',
      briefing.summary,
      '',
      '**Today\'s priorities:**',
      ...briefing.top_priorities.map((p, i) => `${i + 1}. ${p}`),
      briefing.calendar_highlight ? `\n📅 ${briefing.calendar_highlight}` : '',
      briefing.followup_reminder ? `\n👤 ${briefing.followup_reminder}` : '',
      '',
      briefing.motivation
    ].filter(Boolean).join('\n')

    // Cache the briefing
    await supabase.from('memory_summaries').insert({
      user_id: userId,
      period: `daily-${today}`,
      summary_text: briefingText
    })

    return NextResponse.json({ briefing: briefingText, cached: false })
  } catch (error: unknown) {
    console.error('[BRIEFING] Error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
