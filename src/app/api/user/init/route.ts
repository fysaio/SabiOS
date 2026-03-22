export const dynamic = 'force-dynamic'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Verify the requesting user using the session
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const name = user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'

  // Insert a row into public.users
  const { error: insertError } = await supabase.from('users').upsert({
    id: user.id,
    email: user.email,
    name: name
  })

  if (insertError) {
    console.error('Insert public.users error:', insertError)
  }

  // Call the DB function — creates core_profiles, working_memory, first conversation
  const { error } = await supabase.rpc('initialise_new_user', {
    p_user_id: user.id,
    p_email: user.email,
    p_name: name,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

export async function PATCH() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error } = await supabase
    .from('users')
    .update({ onboarding_complete: true })
    .eq('id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
