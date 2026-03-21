import { createClient } from '@supabase/supabase-js'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

const MAX_DAILY_NOTIFICATIONS = 5

/**
 * Check if we can send another notification to this user today.
 * Returns true if under the daily limit.
 */
export async function canSendNotification(userId: string): Promise<boolean> {
  const supabase = getServiceClient()
  const today = new Date().toISOString().split('T')[0]

  const { count } = await supabase
    .from('notification_log')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('sent_at', `${today}T00:00:00`)

  return (count || 0) < MAX_DAILY_NOTIFICATIONS
}

/**
 * Get notification count for today.
 */
export async function getNotificationCount(userId: string): Promise<number> {
  const supabase = getServiceClient()
  const today = new Date().toISOString().split('T')[0]

  const { count } = await supabase
    .from('notification_log')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('sent_at', `${today}T00:00:00`)

  return count || 0
}
