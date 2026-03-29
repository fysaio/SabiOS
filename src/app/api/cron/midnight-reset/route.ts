import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
import { createClient } from '@supabase/supabase-js'

// This cron runs at midnight every day via Vercel Cron
// It uses the service role key since there's no user session
const getSupabaseClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

export async function GET(req: Request) {
  const supabase = getSupabaseClient()
  try {
    // Verify cron secret in production
    const authHeader = req.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const today = new Date().toISOString().split('T')[0]

    let activeConvosCount = 0
    let activeUsersCount = 0

    // 1. Mark all active conversations as 'wrapped' for users who didn't do an evening wrap
    const { data: activeConvos } = await supabase
      .from('conversations')
      .select('id, user_id')
      .eq('date', today)
      .eq('wrap_completed', false)

    if (activeConvos && activeConvos.length > 0) {
      activeConvosCount = activeConvos.length
      const ids = activeConvos.map(c => c.id)
      await supabase
        .from('conversations')
        .update({ wrap_completed: true })
        .in('id', ids)
      
      console.log(`[CRON midnight-reset] Marked ${ids.length} unwrapped conversations as wrapped`)
    }

    // 2. Create a new conversation row for each active user for the new date
    const { data: activeUsers } = await supabase
      .from('users')
      .select('id')

    if (activeUsers) {
      activeUsersCount = activeUsers.length
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowStr = tomorrow.toISOString().split('T')[0]

      const newConvos = activeUsers.map(u => ({
        user_id: u.id,
        date: tomorrowStr,
        wrap_completed: false
      }))

      const { error: insertError } = await supabase
        .from('conversations')
        .insert(newConvos)

      if (insertError) console.error('[CRON midnight-reset] Insert error:', insertError)
      else console.log(`[CRON midnight-reset] Created ${newConvos.length} new conversation rows for ${tomorrowStr}`)
    }

    // 3. Reset focus_sessions_today to 0 on the users table
    const { error: resetError } = await supabase
      .from('users')
      .update({ focus_sessions_today: 0 })
      .gte('focus_sessions_today', 1)

    if (resetError) console.error('[CRON midnight-reset] Reset error:', resetError)
    else console.log('[CRON midnight-reset] Reset focus_sessions_today for all users')

    return NextResponse.json({ 
      success: true, 
      wrapped: activeConvosCount,
      newConversations: activeUsersCount
    })
  } catch (error: unknown) {
    console.error('[CRON midnight-reset] Fatal error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
