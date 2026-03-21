import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { subscription } = await req.json()
    if (!subscription) return NextResponse.json({ error: 'Missing subscription' }, { status: 400 })

    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Save the subscription to the user's row
    const { error } = await supabase
      .from('users')
      .update({ push_subscription: subscription })
      .eq('id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Subscription error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
