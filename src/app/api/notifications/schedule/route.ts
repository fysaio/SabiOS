import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s: { name: string; value: string; options?: Record<string, unknown> }[]) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options as Record<string, unknown>)) } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { action, time, personId, type } = body as {
    action: string; time: string; personId?: string; type?: string
  }

  // Parse natural time string into timestamp
  const now = new Date()
  let scheduledFor: Date

  const timeMatch = time.match(/(\d{1,2})\s*(am|pm)/i)
  const inMatch = time.match(/in\s+(\d+)\s*(hour|minute|min)/i)
  const tomorrowMatch = time.match(/tomorrow/i)

  if (timeMatch) {
    let hours = parseInt(timeMatch[1])
    const meridiem = timeMatch[2].toLowerCase()
    if (meridiem === 'pm' && hours !== 12) hours += 12
    if (meridiem === 'am' && hours === 12) hours = 0
    scheduledFor = new Date(now)
    scheduledFor.setHours(hours, 0, 0, 0)
    if (scheduledFor <= now) scheduledFor.setDate(scheduledFor.getDate() + 1)
  } else if (inMatch) {
    const amount = parseInt(inMatch[1])
    const unit = inMatch[2].toLowerCase()
    scheduledFor = new Date(now)
    if (unit.startsWith('hour')) {
      scheduledFor.setHours(scheduledFor.getHours() + amount)
    } else {
      scheduledFor.setMinutes(scheduledFor.getMinutes() + amount)
    }
  } else if (tomorrowMatch) {
    // Get user's wake_time or default to 7am
    const { data: profile } = await supabase
      .from('core_profiles')
      .select('wake_time')
      .eq('user_id', user.id)
      .single()
    const wakeHour = profile?.wake_time ? parseInt(String(profile.wake_time).split(':')[0]) : 7
    scheduledFor = new Date(now)
    scheduledFor.setDate(scheduledFor.getDate() + 1)
    scheduledFor.setHours(wakeHour, 0, 0, 0)
  } else {
    // Fallback: 1 hour from now
    scheduledFor = new Date(now.getTime() + 60 * 60 * 1000)
  }

  // Insert reminder
  const { error: insertError } = await supabase
    .from('reminders')
    .insert({
      user_id: user.id,
      action,
      scheduled_for: scheduledFor.toISOString(),
      notification_type: type ?? 'reminder_confirm',
      status: 'pending',
      ...(personId ? { person_id: personId } : {}),
    })

  if (insertError) {
    console.error('Failed to insert reminder:', insertError)
    return NextResponse.json({ error: 'Failed to schedule' }, { status: 500 })
  }

  // Add to working_memory.todays_reminders
  const { data: wm } = await supabase
    .from('working_memory')
    .select('todays_reminders')
    .eq('user_id', user.id)
    .single()

  const existing = (wm?.todays_reminders as string[]) ?? []
  await supabase
    .from('working_memory')
    .update({
      todays_reminders: [...existing, `${action} at ${scheduledFor.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}`],
    })
    .eq('user_id', user.id)

  return NextResponse.json({
    success: true,
    scheduledFor: scheduledFor.toISOString(),
  })
}
