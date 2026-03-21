import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { getTodayEvents } from '@/lib/calendar/google'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const events = await getTodayEvents()

    return NextResponse.json({ events })
  } catch (error: any) {
    console.error('[CALENDAR] Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
