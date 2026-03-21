import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') ?? '/chat'

  if (code) {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${requestUrl.origin}${next}`)
    } else {
      console.error('[AUTH CALLBACK] Error exchanging code for session:', error)
    }
  }

  // If there's no code or an error occurred, redirect to login
  return NextResponse.redirect(`${requestUrl.origin}/login`)
}
