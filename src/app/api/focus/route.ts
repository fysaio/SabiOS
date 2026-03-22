export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { duration_actual, task_id, status } = await req.json()
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Insert focus session
    const { error: focusError } = await supabase
      .from('focus_sessions')
      .insert({
        user_id: user.id,
        duration_actual,
        task_id: task_id || null,
        status
      })

    if (focusError) throw focusError

    // Log the streak for the day (if completed)
    if (status === 'completed') {
      await supabase.rpc('update_streak', { p_user_id: user.id })
    }

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    console.error("Focus logging error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
