import { createClient } from '@supabase/supabase-js'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Determine what notification to send based on time of day and user state.
 */
export async function getScheduledNotification(userId: string): Promise<{
  should_send: boolean
  type: string
  title: string
  body: string
} | null> {
  const supabase = getServiceClient()
  const hour = new Date().getHours()

  // Morning: 5am-8am → morning briefing
  if (hour >= 5 && hour <= 8) {
    return {
      should_send: true,
      type: 'morning_briefing',
      title: 'Good morning ☀️',
      body: 'Your briefing is ready. Tap to see what matters today.'
    }
  }

  // Midday: 12pm-2pm → nudge if no messages today
  if (hour >= 12 && hour <= 14) {
    const today = new Date().toISOString().split('T')[0]
    const { count } = await supabase
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'user')
      // We need to join through conversations, but simplified:
    
    // Check if user has interacted today via conversations
    const { data: convo } = await supabase
      .from('conversations')
      .select('id')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle()

    if (!convo) {
      return {
        should_send: true,
        type: 'midday_nudge',
        title: 'Quick check-in 👋',
        body: "Haven't heard from you today. Drop a thought if you need to offload."
      }
    }
  }

  // Evening: 7pm-9pm → evening wrap reminder
  if (hour >= 19 && hour <= 21) {
    const today = new Date().toISOString().split('T')[0]
    const { data: convo } = await supabase
      .from('conversations')
      .select('wrap_completed')
      .eq('user_id', userId)
      .eq('date', today)
      .maybeSingle()

    if (convo && !convo.wrap_completed) {
      return {
        should_send: true,
        type: 'evening_wrap',
        title: 'Time to wrap up 🌙',
        body: 'How did today go? Let\'s close it out together.'
      }
    }
  }

  return null
}
