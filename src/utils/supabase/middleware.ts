import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

export const updateSession = async (request: NextRequest) => {
  // Create an unmodified response
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    },
  );

  // Refresh session
  const { data: { user } } = await supabase.auth.getUser()

  const protectedPaths = ['/chat', '/about', '/focus', '/upgrade', '/onboarding']
  const isProtected = protectedPaths.some(p => request.nextUrl.pathname.startsWith(p))

  if (isProtected && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user) {
    const isLoginPath = request.nextUrl.pathname === '/login'
    
    // Check onboarding status
    const { data: userData } = await supabase
      .from('users')
      .select('onboarding_complete')
      .eq('id', user.id)
      .single()

    const isOnboardingComplete = userData?.onboarding_complete === true
    const isGoingToChat = request.nextUrl.pathname.startsWith('/chat')
    const isGoingToOnboarding = request.nextUrl.pathname.startsWith('/onboarding')

    // Redirect login to the appropriate portal
    if (isLoginPath) {
      return NextResponse.redirect(new URL(isOnboardingComplete ? '/chat' : '/onboarding', request.url))
    }

    // Protect chat vs onboarding zones
    if (!isOnboardingComplete && isGoingToChat) {
      return NextResponse.redirect(new URL('/onboarding', request.url))
    }
    if (isOnboardingComplete && isGoingToOnboarding) {
      return NextResponse.redirect(new URL('/chat', request.url))
    }
  }

  return supabaseResponse
};
