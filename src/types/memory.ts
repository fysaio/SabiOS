export interface MemoryPackage {
  user: {
    name: string
    age_range: string | null
    location: string | null
    life_stage: string | null
    communication_style: string | null
    planning_style: string | null
    morning_style: string | null
    vulnerability_window: string | null
    primary_pain_point: string | null
    primary_goal: string | null
    has_spiritual_life: boolean
    spiritual_notes: string | null
    onboarding_summary: string | null
  }
  life_areas: Array<{
    name: string
    category: string
    time_weight: string | null
  }>
  people: Array<{
    name: string
    relationship_type: string | null
    relationship_depth: string | null
    last_contact_date: string | null
    pending_action: string | null
    notes: string | null
  }>
  working: {
    open_tasks: Array<{ task: string; urgency: string; deadline: string | null }>
    open_followups: Array<{ person: string; action: string }>
    week_priorities: string[]
    yesterday_summary: string | null
    carried_items: string[]
    emotional_baseline: string
    active_habits: Array<{ habit: string; streak: number; last_done: string | null }>
    todays_reminders: Array<{ action: string; time: string }>
  }
  recent_memories: Array<{
    content: string
    category: string
    created_at: string
    importance: number
  }>
  plan: {
    tier: 'free' | 'pro' | 'student'
    people_used: number
    people_limit: number
    habits_used: number
    habit_limit: number
    memory_depth_days: number
  }
  streak_count: number
  streak_last_date: string | null
}
