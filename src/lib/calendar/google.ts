import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function getTodayEvents() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Get the access token from the current session
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return []

  const accessToken = session.provider_token  // Google OAuth token

  if (!accessToken) return []  // User denied calendar — graceful fallback

  const now = new Date()
  const startOfDay = new Date(now.setHours(0, 0, 0, 0)).toISOString()
  const endOfDay = new Date(now.setHours(23, 59, 59, 999)).toISOString()

  try {
    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${startOfDay}&timeMax=${endOfDay}&singleEvents=true&orderBy=startTime`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )

    if (!res.ok) return []  // Handle expired token or disabled API gracefully

    const data = await res.json()
    return data.items ?? []
  } catch {
    return []
  }
}
