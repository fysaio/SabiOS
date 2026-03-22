import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s: { name: string; value: string; options?: Record<string, unknown> }[]) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options as Record<string, unknown>)) } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const today = new Date().toISOString().split('T')[0]

  // Get today's completed tasks
  const { data: doneTasks } = await supabase
    .from('tasks')
    .select('title, status')
    .eq('user_id', user.id)
    .gte('done_at', today)
    .eq('status', 'done')

  // Get carried items from working memory
  const { data: wm } = await supabase
    .from('working_memory')
    .select('carried_items, week_priorities')
    .eq('user_id', user.id)
    .single()

  // Get streak
  const { data: userData } = await supabase
    .from('users')
    .select('streak_count')
    .eq('id', user.id)
    .single()

  const items = [
    ...(doneTasks ?? []).map(t => ({
      text: `${t.title} — submitted ✓`,
      type: 'done' as const,
    })),
    ...((wm?.carried_items as string[] ?? [])).map(item => ({
      text: `${item} — carry to tomorrow`,
      type: 'carried' as const,
    })),
  ]

  const dayLabel = new Date().toLocaleDateString('en-NG', { weekday: 'long' }) + ' — Today'

  return NextResponse.json({
    dayLabel,
    items: items.slice(0, 5),
    streakCount: userData?.streak_count ?? 0,
  })
}
