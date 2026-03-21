import { createClient } from '@supabase/supabase-js'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Send a push notification to a specific user via the internal API.
 */
export async function sendPushToUser(userId: string, title: string, body: string, url?: string) {
  try {
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https'
    const host = process.env.VERCEL_URL || 'localhost:3000'
    const appUrl = `${protocol}://${host}`

    const res = await fetch(`${appUrl}/api/notifications/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, title, body, url })
    })

    return await res.json()
  } catch (err) {
    console.error('[push] Failed to send:', err)
    return { sent: false, reason: 'error' }
  }
}

/**
 * Send push notifications to all subscribed users.
 */
export async function sendPushToAll(title: string, body: string, url?: string) {
  const supabase = getServiceClient()
  
  const { data: users } = await supabase
    .from('users')
    .select('id')
    .not('push_subscription', 'is', null)

  if (!users || users.length === 0) return { sent: 0 }

  const results = await Promise.allSettled(
    users.map(u => sendPushToUser(u.id, title, body, url))
  )

  const sent = results.filter(r => r.status === 'fulfilled' && (r as PromiseFulfilledResult<{ sent: boolean }>).value.sent).length

  return { sent, total: users.length }
}
