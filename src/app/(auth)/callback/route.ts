import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`)
  }

  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Exchange code for session
  const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !session) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`)
  }

  // Initialise user rows in DB (idempotent — safe to call multiple times)
  await fetch(`${origin}/api/user/init`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      userId: session.user.id,
      email: session.user.email,
      name: session.user.user_metadata?.full_name ?? null,
    }),
  })

  // Check if onboarding is complete
  const { data: userData } = await supabase
    .from('users')
    .select('onboarding_complete')
    .eq('id', session.user.id)
    .single()

  const destination = userData?.onboarding_complete ? '/chat' : '/onboarding'
  return NextResponse.redirect(`${origin}${destination}`)
}
