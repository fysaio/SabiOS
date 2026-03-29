export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
// web-push would be imported here once installed

const getSupabaseClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

/**
 * POST /api/notifications/send
 * Internal endpoint to trigger a push notification to a specific user.
 * Body: { userId, title, body, url? }
 */
export async function POST(req: Request) {
  const supabase = getSupabaseClient()
  try {
    const { userId, title, body: notifBody } = await req.json()

    if (!userId || !title) {
      return NextResponse.json({ error: 'userId and title are required' }, { status: 400 })
    }

    // 1. Check notification fatigue limit (max 5/day)
    const today = new Date().toISOString().split('T')[0]
    const { count } = await supabase
      .from('notification_log')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('sent_at', `${today}T00:00:00`)

    if ((count || 0) >= 5) {
      console.log(`[NOTIFICATIONS] Fatigue limit reached for user ${userId}`)
      return NextResponse.json({ sent: false, reason: 'fatigue_limit' })
    }

    // 2. Get user's push subscription
    const { data: userData } = await supabase
      .from('users')
      .select('push_subscription')
      .eq('id', userId)
      .single()

    if (!userData?.push_subscription) {
      return NextResponse.json({ sent: false, reason: 'no_subscription' })
    }

    // 3. Send notification via Web Push API
    // NOTE: Requires `web-push` package to be installed
    // const webpush = require('web-push')
    // webpush.setVapidDetails(
    //   'mailto:hello@sabios.ng',
    //   process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    //   process.env.VAPID_PRIVATE_KEY!
    // )
    // await webpush.sendNotification(
    //   userData.push_subscription,
    //   JSON.stringify({ title, body: notifBody, url: url || '/chat' })
    // )
    
    console.log(`[NOTIFICATIONS] Would send to ${userId}: "${title}" - "${notifBody}"`)

    // 4. Log the notification
    await supabase.from('notification_log').insert({
      user_id: userId,
      type: title.includes('morning') ? 'morning_briefing' : 'nudge'
    })

    return NextResponse.json({ sent: true })
  } catch (error: unknown) {
    console.error('[NOTIFICATIONS] Send error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
