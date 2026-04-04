import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { generateEmbedding } from './embeddings'

export interface MemoryPackage {
  user: {
    name: string
    summary: string
    timezone: string
    morning_style: string
    energy_pattern: string
    primary_goal: string
    primary_pain: string
  }
  today: {
    priorities: Array<{ task: string; urgency: string; deadline: string }>
    followups: Array<{ person: string; action: string; days_overdue: number }>
    habits: Array<{ habit: string; streak: number; done_today: boolean }>
    calendar: Array<{ title: string; start: string; end: string }>
    emotional_baseline: string
    mode: string
  }
  recent: {
    yesterday_summary: string
    completed_this_week: string[]
    people_contacted: Array<{ name: string; when: string }>
    carried_items: string[]
  }
  retrieved: Array<{
    content: string
    category: string
    importance: number
    age_days: number
  }>
  people_snapshot: Array<{
    name: string
    relationship: string
    last_contact: string
    pending: string | null
    days_since: number
  }>
}

const packageCache = new Map<string, { timestamp: number; promise: Promise<MemoryPackage> }>()

export async function buildMemoryPackage(
  userId: string,
  currentMessage: string = ''
): Promise<MemoryPackage> {
  const cacheKey = `${userId}:${currentMessage}`
  const cached = packageCache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < 10000) {
    return cached.promise.then(data => JSON.parse(JSON.stringify(data)))
  }

  // Clear stale entries
  packageCache.forEach((value, key) => {
    if (Date.now() - value.timestamp >= 10000) {
      packageCache.delete(key)
    }
  })

  const promise = (async () => {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(s) {
            s.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          },
        },
      }
    )

    // ⚡ Sabi-Speed Optimization: Single lightweight query first
    const { data: profile } = await supabase
      .from('core_profiles')
      .select('preferred_name, onboarding_summary, morning_style, energy_pattern, primary_goal, primary_pain_point, user_id')
      .eq('user_id', userId)
      .maybeSingle()

    if (!profile) {
      return {
        user: { name: 'there', summary: '', timezone: 'Africa/Lagos', morning_style: '', energy_pattern: '', primary_goal: '', primary_pain: '' },
        today: { priorities: [], followups: [], habits: [], calendar: [], emotional_baseline: 'neutral', mode: 'onboarding' },
        recent: { yesterday_summary: '', completed_this_week: [], people_contacted: [], carried_items: [] },
        retrieved: [],
        people_snapshot: [],
      }
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

    const [
      { data: wm },
      { data: people },
      { data: userData },
      { data: completedRecently },
      { data: contactedRecently },
    ] = await Promise.all([
      supabase.from('working_memory').select(
        'open_tasks, open_followups, active_habits, emotional_baseline, yesterday_summary, carried_items'
      ).eq('user_id', userId).maybeSingle(),

      supabase.from('people').select(
        'name, relationship_type, last_contact_date, pending_action, contact_frequency'
      ).eq('user_id', userId).eq('is_active', true).limit(8),

      supabase.from('users').select(
        'timezone, current_mode'
      ).eq('id', userId).maybeSingle(),

      supabase.from('tasks').select('title, done_at')
        .eq('user_id', userId).eq('status', 'done')
        .gte('done_at', sevenDaysAgo)
        .order('done_at', { ascending: false })
        .limit(8),

      supabase.from('people').select('name, last_contact_date')
        .eq('user_id', userId)
        .gte('last_contact_date', sevenDaysAgo.split('T')[0])
        .order('last_contact_date', { ascending: false })
        .limit(10),
    ])

    // VECTOR SEARCH
    let retrievedMemories: MemoryPackage['retrieved'] = []
    if (currentMessage.length > 10) {
      try {
        const embedding = await generateEmbedding(currentMessage)
        const { data: similar } = await supabase.rpc('match_episodic_memories', {
          p_user_id: userId, p_embedding: embedding, p_match_threshold: 0.75, p_match_count: 3
        })
        if (similar) {
          retrievedMemories = similar.map((m: Record<string, unknown>) => ({
            content: m.content as string,
            category: m.category as string,
            importance: m.importance as number,
            age_days: Math.floor((Date.now() - new Date(m.created_at as string).getTime()) / (1000 * 60 * 60 * 24)),
          }))
        }
      } catch { /* ignore */ }
    }

    // PROCESS DATA
    const openTasks = ((wm?.open_tasks as MemoryPackage['today']['priorities']) ?? []).slice(0, 3)
    const followups = ((wm?.open_followups as Array<{ person: string; action: string; since?: string }>) ?? []).slice(0, 3).map(f => ({
      person: f.person,
      action: f.action,
      days_overdue: f.since ? Math.floor((Date.now() - new Date(f.since).getTime()) / (1000 * 60 * 60 * 24)) : 0,
    }))

    const peopleSnapshot = (people ?? []).map(p => ({
      name: p.name,
      relationship: p.relationship_type ?? 'contact',
      last_contact: p.last_contact_date ?? 'never',
      pending: p.pending_action,
      days_since: p.last_contact_date ? Math.floor((Date.now() - new Date(p.last_contact_date).getTime()) / (1000 * 60 * 60 * 24)) : 999
    })).sort((a, b) => b.days_since - a.days_since)

    return {
      user: {
        name: profile.preferred_name ?? 'there',
        summary: profile.onboarding_summary ?? '',
        timezone: userData?.timezone ?? 'Africa/Lagos',
        morning_style: profile.morning_style ?? '',
        energy_pattern: profile.energy_pattern ?? '',
        primary_goal: profile.primary_goal ?? '',
        primary_pain: profile.primary_pain_point ?? '',
      },
      today: {
        priorities: openTasks,
        followups,
        habits: (wm?.active_habits as MemoryPackage['today']['habits']) ?? [],
        calendar: [],
        emotional_baseline: wm?.emotional_baseline ?? 'neutral',
        mode: userData?.current_mode ?? 'freeform',
      },
      recent: {
        yesterday_summary: wm?.yesterday_summary ?? '',
        completed_this_week: (completedRecently ?? []).map((t: { title: string }) => t.title),
        people_contacted: (contactedRecently ?? []).map((p: { name: string, last_contact_date?: string }) => ({ name: p.name, when: p.last_contact_date ?? '' })),
        carried_items: (wm?.carried_items as string[]) ?? [],
      },
      retrieved: retrievedMemories,
      people_snapshot: peopleSnapshot,
    }
  })()

  packageCache.set(cacheKey, { timestamp: Date.now(), promise })
  return promise.then(data => JSON.parse(JSON.stringify(data)))
}
