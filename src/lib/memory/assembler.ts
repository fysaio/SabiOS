import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { MemoryPackage } from '@/types/memory'

export async function buildMemoryPackage(userId: string): Promise<MemoryPackage> {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Fetch all layers in parallel for speed
  const [
    { data: user },
    { data: core },
    { data: areas },
    { data: people },
    { data: working },
    { data: recent_episodic }
  ] = await Promise.all([
    supabase.from('users').select('name, plan, people_limit, habits_limit, memory_depth_days, streak_count, streak_last_date').eq('id', userId).single(),
    supabase.from('core_profiles').select('*').eq('user_id', userId).single(),
    supabase.from('life_areas').select('*').eq('user_id', userId),
    supabase.from('people').select('*').eq('user_id', userId),
    supabase.from('working_memory').select('*').eq('user_id', userId).single(),
    supabase.from('episodic_memory').select('content, category, created_at, importance').eq('user_id', userId).order('created_at', { ascending: false }).limit(20)
  ])

  // Map to the strict MemoryPackage interface defined in PRD Section 13
  return {
    user: {
      name: user?.name || 'User',
      age_range: core?.age_range || null,
      location: core?.location || null,
      life_stage: core?.life_stage || null,
      communication_style: core?.communication_style || null,
      planning_style: core?.planning_style || null,
      morning_style: core?.morning_style || null,
      vulnerability_window: core?.vulnerability_window || null,
      primary_pain_point: core?.primary_pain_point || null,
      primary_goal: core?.primary_goal || null,
      has_spiritual_life: core?.has_spiritual_life || false,
      spiritual_notes: core?.spiritual_notes || null,
      onboarding_summary: core?.onboarding_summary || null,
    },
    life_areas: (areas || []).map(a => ({
      name: a.name,
      category: a.category,
      time_weight: a.time_weight,
    })),
    people: (people || []).map(p => ({
      name: p.name,
      relationship_type: p.relationship_type,
      relationship_depth: p.relationship_depth,
      last_contact_date: p.last_contact_date,
      pending_action: p.pending_action,
      notes: p.notes,
    })),
    working: {
      open_tasks: working?.open_tasks || [],
      open_followups: working?.open_followups || [],
      week_priorities: working?.week_priorities || [],
      yesterday_summary: working?.yesterday_summary || null,
      carried_items: working?.carried_items || [],
      emotional_baseline: working?.emotional_baseline || 'neutral',
      active_habits: working?.active_habits || [],
      todays_reminders: working?.todays_reminders || [],
    },
    recent_memories: (recent_episodic || []).map(m => ({
      content: m.content,
      category: m.category,
      created_at: m.created_at,
      importance: m.importance,
    })),
    plan: {
      tier: (user?.plan as 'free' | 'pro') || 'free',
      people_used: (people || []).length,
      people_limit: user?.people_limit || 5,
      habits_used: (working?.active_habits || []).length,
      habit_limit: user?.habits_limit || 1,
      memory_depth_days: user?.memory_depth_days || 30,
    },
    streak_count: user?.streak_count || 0,
    streak_last_date: user?.streak_last_date || null,
  }
}
