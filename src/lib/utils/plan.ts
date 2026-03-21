import { createClient } from '@supabase/supabase-js'

interface PlanLimits {
  people_limit: number
  habits_limit: number
  memory_depth_days: number
  focus_sessions_per_day: number
}

const PLAN_LIMITS: Record<string, PlanLimits> = {
  free: {
    people_limit: 5,
    habits_limit: 1,
    memory_depth_days: 30,
    focus_sessions_per_day: 3
  },
  pro: {
    people_limit: 999,
    habits_limit: 999,
    memory_depth_days: 365,
    focus_sessions_per_day: 999
  },
  student: {
    people_limit: 15,
    habits_limit: 5,
    memory_depth_days: 90,
    focus_sessions_per_day: 10
  }
}

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Check if the user can add another tracked person.
 */
export async function canAddPerson(userId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const supabase = getServiceClient()
  
  const { data: user } = await supabase.from('users').select('plan, people_limit').eq('id', userId).single()
  const { count } = await supabase.from('people').select('id', { count: 'exact', head: true }).eq('user_id', userId)

  const limit = user?.people_limit || PLAN_LIMITS[user?.plan || 'free'].people_limit
  const current = count || 0

  return { allowed: current < limit, current, limit }
}

/**
 * Check if the user can add another habit.
 */
export async function canAddHabit(userId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const supabase = getServiceClient()
  
  const { data: user } = await supabase.from('users').select('plan, habits_limit').eq('id', userId).single()
  const { data: workingMem } = await supabase.from('working_memory').select('active_habits').eq('user_id', userId).single()

  const limit = user?.habits_limit || PLAN_LIMITS[user?.plan || 'free'].habits_limit
  const current = Array.isArray(workingMem?.active_habits) ? workingMem.active_habits.length : 0

  return { allowed: current < limit, current, limit }
}

/**
 * Check if the user can start another focus session today.
 */
export async function canStartFocus(userId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const supabase = getServiceClient()
  
  const { data: user } = await supabase.from('users').select('plan, focus_sessions_today').eq('id', userId).single()
  const plan = user?.plan || 'free'
  const limit = PLAN_LIMITS[plan].focus_sessions_per_day
  const current = user?.focus_sessions_today || 0

  return { allowed: current < limit, current, limit }
}

/**
 * Get memory depth in days for the user's plan.
 */
export async function getMemoryDepth(userId: string): Promise<number> {
  const supabase = getServiceClient()
  const { data: user } = await supabase.from('users').select('plan, memory_depth_days').eq('id', userId).single()
  return user?.memory_depth_days || PLAN_LIMITS[user?.plan || 'free'].memory_depth_days
}

/**
 * Get all plan usage info for the About page.
 */
export async function getPlanUsage(userId: string) {
  const [people, habits, focus] = await Promise.all([
    canAddPerson(userId),
    canAddHabit(userId),
    canStartFocus(userId)
  ])

  const depth = await getMemoryDepth(userId)
  const supabase = getServiceClient()
  const { data: user } = await supabase.from('users').select('plan').eq('id', userId).single()

  return {
    plan: user?.plan || 'free',
    people,
    habits,
    focus,
    memory_depth_days: depth
  }
}
