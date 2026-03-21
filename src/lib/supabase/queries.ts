import { createClient } from '@supabase/supabase-js'

/**
 * Service-role Supabase client for server-side operations
 * that don't have a user cookie context (cron jobs, background tasks).
 */
function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Persist a message to the messages table.
 * Creates or finds today's conversation first.
 */
export async function persistMessage(
  userId: string,
  role: 'user' | 'assistant',
  content: string,
  componentType?: string,
  componentData?: Record<string, unknown>
) {
  const supabase = getServiceClient()

  // Get or create today's conversation
  const today = new Date().toISOString().split('T')[0]
  let { data: convo } = await supabase
    .from('conversations')
    .select('id')
    .eq('user_id', userId)
    .eq('date', today)
    .maybeSingle()

  if (!convo) {
    const { data: newConvo } = await supabase
      .from('conversations')
      .insert({ user_id: userId, date: today })
      .select('id')
      .single()
    convo = newConvo
  }

  if (!convo) {
    console.error('[persistMessage] Could not get/create conversation')
    return null
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: convo.id,
      role,
      content,
      component_type: componentType || null,
      component_data: componentData || null
    })
    .select('id')
    .single()

  if (error) {
    console.error('[persistMessage] Insert error:', error)
    return null
  }

  return data
}

/**
 * Fetch today's conversation messages for a user.
 */
export async function getTodayMessages(userId: string) {
  const supabase = getServiceClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: convo } = await supabase
    .from('conversations')
    .select('id')
    .eq('user_id', userId)
    .eq('date', today)
    .maybeSingle()

  if (!convo) return []

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', convo.id)
    .order('created_at', { ascending: true })

  return messages || []
}

/**
 * Fetch pending facts for a user (unresolved clarifications).
 */
export async function getPendingFacts(userId: string) {
  const supabase = getServiceClient()

  const { data } = await supabase
    .from('pending_facts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10)

  return data || []
}
