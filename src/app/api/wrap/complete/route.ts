import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST() {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s: { name: string; value: string; options?: Record<string, unknown> }[]) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options as Record<string, unknown>)) } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const today = new Date().toISOString().split('T')[0]

  // Mark today's conversation as wrapped
  await supabase
    .from('conversations')
    .update({ wrap_completed: true, status: 'wrapped', wrapped_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .eq('date', today)

  // Update streak
  await supabase.rpc('update_streak', { p_user_id: user.id })

  // Clear today's reminders in working memory
  await supabase
    .from('working_memory')
    .update({ todays_reminders: [] })
    .eq('user_id', user.id)

  return NextResponse.json({ success: true })
}
