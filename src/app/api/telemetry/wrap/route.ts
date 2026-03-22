export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const now = new Date()
    const startOfDay = new Date(now.setHours(0, 0, 0, 0)).toISOString()

    // 1. Get Tasks Completed Today
    const { data: completed } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .gte('done_at', startOfDay)

    // 2. Get Tasks Carried Forward (Open)
    const { data: carried } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'open')

    // 3. Get Streak
    const { data: userData } = await supabase
      .from('users')
      .select('streak')
      .eq('id', user.id)
      .single()

    return NextResponse.json({
      tasksCompleted: completed?.length || 0,
      tasksCarriedForward: carried?.length || 0,
      streak: userData?.streak || 0
    })
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }

}
