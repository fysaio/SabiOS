import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`)
  }

  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  // Step 1 — exchange the code for a session
  const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !session) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`)
  }

  // Step 2 — call user init to create DB rows if they don't exist yet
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

  // Step 3 — check onboarding_complete on users table
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('onboarding_complete')
    .eq('id', session.user.id)
    .single()

  // Step 4 — route correctly
  // If we cannot read the user row, or onboarding is not complete, go to onboarding
  if (userError || !userData || !userData.onboarding_complete) {
    return NextResponse.redirect(`${origin}/onboarding`)
  }

  // Only go to chat if onboarding is explicitly marked complete
  return NextResponse.redirect(`${origin}/chat`)
}
