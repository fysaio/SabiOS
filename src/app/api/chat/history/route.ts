import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { getTodayMessages } from '@/lib/supabase/queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const messages = await getTodayMessages(user.id)

    return NextResponse.json({ messages }, {
      headers: {
        'Cache-Control': 'public, max-age=3600',
      }
    })
  } catch (err) {
    console.log(err)
    return NextResponse.json({ messages: [] })
  }
}
