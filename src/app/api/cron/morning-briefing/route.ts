export const dynamic = 'force-dynamic'
import webpush from 'web-push'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// Setup VAPID keys for authentication with Push Servers (FCM, Apple, etc)
if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:sabi@example.com',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  )
}

// We use the Service Role key here because Cron jobs don't authenticate as a specific user
const getSupabaseClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

export async function POST() {
  const supabase = getSupabaseClient()
  try {
    // 1. Fetch users who have active push subscriptions
    const { data: users, error } = await supabase
      .from('users')
      .select('id, push_subscription')
      .not('push_subscription', 'is', null)

    if (error) throw error
    if (!users || users.length === 0) {
      return NextResponse.json({ message: 'No subscribed users found' })
    }

    // 2. Dispatch notifications to all subscribers in parallel
    const promises = users.map(user => 
      webpush.sendNotification(
        user.push_subscription, 
        JSON.stringify({
          title: 'SabiOS is ready',
          body: 'Your daily briefing has been dynamically generated.'
        })
      ).catch(e => {
        // If a subscription is dead (e.g. user revoked permission on Android), handle it here
        console.error(`Failed to push to user ${user.id}:`, e)
      })
    )

    await Promise.all(promises)

    return NextResponse.json({ success: true, dispatched_count: users.length })
  } catch (err: unknown) {
    console.error("Cron Error Dispatching Notifications:", err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 })
  }
}
