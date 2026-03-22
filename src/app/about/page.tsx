'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import { StatusBar } from '@/components/layout/StatusBar'
import { TabBar } from '@/components/layout/TabBar'
import { StreakDots } from '@/components/ui/StreakDots'

interface AboutData {
  profile:       Record<string, string | boolean | null>
  lifeAreas:     Array<{ name: string; category: string }>
  people:        Array<{ name: string; relationship_type: string | null; pending_action: string | null }>
  habits:        Array<{ habit: string; streak: number }>
  plan:          string
  isPro:         boolean
  streakCount:   number
  peopleLimit:   number
  habitLimit:    number
  peopleUsed:    number
  habitsUsed:    number
  memoryDays:    number
}

function SkeletonRow() {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', padding: '9px 0',
      borderBottom: '1px solid var(--st-l)',
    }}>
      <motion.div
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{ width: 80, height: 12, background: 'var(--bd)', borderRadius: 6 }}
      />
      <motion.div
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
        style={{ width: 120, height: 12, background: 'var(--bd)', borderRadius: 6 }}
      />
    </div>
  )
}

function SectionHead({ label }: { label: string }) {
  return (
    <p style={{
      fontFamily: 'DM Mono, monospace',
      fontSize: 9, fontWeight: 500,
      color: 'var(--bl)', letterSpacing: '2px',
      textTransform: 'uppercase', marginBottom: 10,
    }}>
      {label}
    </p>
  )
}

function DataRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'flex-start', padding: '9px 0',
      borderBottom: last ? 'none' : '1px solid var(--st-l)',
    }}>
      <span style={{ fontSize: 12, color: 'var(--st)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ch)', textAlign: 'right', maxWidth: '58%' }}>{value}</span>
    </div>
  )
}

const CATEGORY_LABELS: Record<string, string> = {
  school: 'School', startup: 'Startup', work: 'Work',
  ministry: 'Ministry', church: 'Church', family: 'Family',
  health: 'Health', finance: 'Finance', personal: 'Personal',
  relationships: 'Relationships',
}

export default function AboutPage() {
  const router = useRouter()
  const [data, setData] = useState<AboutData | null>(null)
  const [loading, setLoading] = useState(true)

  const [expandedPerson, setExpandedPerson] = useState<string | null>(null)
  const [personLogs, setPersonLogs] = useState<Record<string, Array<{ date: string; context: string }>>>({})

  const handlePersonTap = async (personName: string) => {
    if (expandedPerson === personName) {
      setExpandedPerson(null)
      return
    }
    setExpandedPerson(personName)
    if (!personLogs[personName]) {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('contact_log')
          .select('date, context')
          .eq('user_id', user.id)
          .eq('person_name', personName)
          .order('date', { ascending: false })
        
        if (data) {
          setPersonLogs(prev => ({ ...prev, [personName]: data }))
        }
      }
    }
  }

  useEffect(() => {
    const load = async () => {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        console.error('Supabase env vars missing')
        setLoading(false)
        return
      }

      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      )

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [
        { data: profile },
        { data: lifeAreas },
        { data: people },
        { data: wm },
        { data: userData },
      ] = await Promise.all([
        supabase.from('core_profiles').select('*').eq('user_id', user.id).single(),
        supabase.from('life_areas').select('name, category').eq('user_id', user.id).eq('is_active', true),
        supabase.from('people').select('name, relationship_type, pending_action').eq('user_id', user.id).eq('is_active', true),
        supabase.from('working_memory').select('active_habits').eq('user_id', user.id).single(),
        supabase.from('users').select('plan, streak_count, people_limit, habit_limit').eq('id', user.id).single(),
      ])

      const habits = (wm?.active_habits as Array<{ habit: string; streak: number }>) ?? []

      setData({
        profile: profile ?? {},
        lifeAreas: lifeAreas ?? [],
        people: people ?? [],
        habits,
        plan: userData?.plan ?? 'free',
        isPro: userData?.plan === 'pro' || userData?.plan === 'student',
        streakCount: userData?.streak_count ?? 0,
        peopleLimit: userData?.people_limit ?? 5,
        habitLimit: userData?.habit_limit ?? 1,
        peopleUsed: (people ?? []).length,
        habitsUsed: habits.length,
        memoryDays: userData?.plan === 'pro' ? 365 : 30,
      })
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const limits = data ? [
    { label: 'People tracked', used: data.peopleUsed, total: data.peopleLimit, unit: '' },
    { label: 'Habits tracked', used: data.habitsUsed, total: data.habitLimit, unit: '' },
    { label: 'Memory depth', used: 28, total: data.plan === 'pro' ? 365 : 30, unit: ' days' },
  ] : []

  return (
    <div style={{
      width: '100%',
      height: '100dvh',
      background: 'var(--ww)',
      position: 'fixed',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Outfit, sans-serif',
    }}>
      <StatusBar />
      <TabBar />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 40px' }}
      >
        {/* Plan row */}
        <motion.div
           initial={{ opacity: 0, y: 6 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.04 }}
           style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 0', borderBottom: '1px solid var(--bd)', marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--st)', fontWeight: 500 }}>
            Your plan
          </span>
          <span>
            <span style={{
              fontSize: 12, fontWeight: 700,
              color: data?.isPro ? 'var(--tc)' : 'var(--mid)'
            }}>
              {loading ? '...' : data?.isPro ? 'Pro ✓' : 'Free'}&nbsp;
            </span>
            {!data?.isPro && !loading && (
              <span
                onClick={() => router.push('/upgrade')}
                style={{ fontSize: 12, fontWeight: 700, color: 'var(--tc)', cursor: 'pointer' }}
              >
                → Upgrade
              </span>
            )}
          </span>
        </motion.div>

        {/* Life Areas */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} style={{ marginBottom: 28 }}>
          <SectionHead label="Life areas" />
          {loading ? (
            Array.from({ length: 3 }, (_, i) => <SkeletonRow key={i} />)
          ) : data?.lifeAreas.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--st)', fontStyle: 'italic' }}>Tell me in chat and I&apos;ll add these</p>
          ) : (
            data?.lifeAreas.map((area, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.06 }}>
                <DataRow label={CATEGORY_LABELS[area.category] ?? area.category} value={area.name} last={i === (data?.lifeAreas.length ?? 0) - 1} />
              </motion.div>
            ))
          )}
        </motion.div>

        {/* Key People */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} style={{ marginBottom: 28 }}>
          <SectionHead label="Key people" />
          {loading ? (
            Array.from({ length: 3 }, (_, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--st-l)' }}>
                <motion.div animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bd)' }} />
                <motion.div animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }} style={{ width: 100, height: 12, background: 'var(--bd)', borderRadius: 6 }} />
              </div>
            ))
          ) : data?.people.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--st)', fontStyle: 'italic' }}>Tell me in chat and I&apos;ll add these</p>
          ) : (
            data?.people.map((p, i) => {
              const isEven = p.name.charCodeAt(0) % 2 === 0
              const isExpanded = expandedPerson === p.name
              const logs = personLogs[p.name]
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.14 + i * 0.06 }} 
                  onClick={() => handlePersonTap(p.name)}
                  style={{
                  display: 'flex', flexDirection: 'column', padding: '9px 0', cursor: 'pointer',
                  borderBottom: i < (data?.people.length ?? 0) - 1 ? '1px solid var(--st-l)' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                      background: isEven ? 'var(--tc-l)' : 'var(--bl-l)',
                      color: isEven ? 'var(--tc)' : 'var(--bl)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700,
                    }}>
                      {p.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--ch)', margin: 0 }}>{p.name}</p>
                      <p style={{ fontSize: 11, color: 'var(--st)', margin: 0 }}>{p.pending_action ?? p.relationship_type ?? ''}</p>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden', paddingLeft: 46 }}
                      >
                        <div style={{ padding: '12px 0 4px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {!logs ? (
                            <div style={{ fontSize: 11, color: 'var(--mid)' }}>Loading history...</div>
                          ) : logs.length === 0 ? (
                            <div style={{ fontSize: 11, color: 'var(--mid)' }}>No contact history logged yet.</div>
                          ) : (
                            logs.map((L, j) => (
                              <div key={j}>
                                <div style={{ fontSize: 9, fontFamily: 'DM Mono, monospace', color: 'var(--st)', marginBottom: 2 }}>
                                  {new Date(L.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--ch)', lineHeight: 1.4 }}>
                                  {L.context}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })
          )}
        </motion.div>

        {/* Daily Rhythm */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 28 }}>
          <SectionHead label="Daily rhythm" />
          {loading ? (
            Array.from({ length: 3 }, (_, i) => <SkeletonRow key={i} />)
          ) : (
            <>
              <DataRow label="Wake time" value={String(data?.profile?.wake_time ?? 'Around 7am')} />
              <DataRow label="Best hours" value="Morning — 9am to 12pm" />
              <DataRow label="Morning style" value={String(data?.profile?.morning_style ?? '—')} last />
            </>
          )}
        </motion.div>

        {/* Tracked Habits */}
        {(loading || (data?.habits.length ?? 0) > 0) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} style={{ marginBottom: 28 }}>
            <SectionHead label="Tracked habits" />
            {loading ? <SkeletonRow /> : data?.habits.map((h, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.24 + i * 0.06 }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < (data?.habits.length ?? 0) - 1 ? '1px solid var(--st-l)' : 'none' }}>
                <span style={{ fontSize: 12, color: 'var(--st)', fontWeight: 500 }}>{h.habit}</span>
                <StreakDots count={h.streak} size="sm" showLabel />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Plan Limits */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {loading ? (
            <div style={{ background: 'var(--st-l)', borderRadius: 18, padding: '18px', marginBottom: 24 }}>
              {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ marginBottom: i < 2 ? 14 : 0 }}><SkeletonRow /></div>)}
            </div>
          ) : !data?.isPro ? (
            <div style={{ background: 'var(--st-l)', borderRadius: 18, padding: '18px', marginBottom: 24 }}>
              {limits.map((lim, i) => {
                const pct = Math.min((lim.used / lim.total) * 100, 100)
                const atMax = lim.used >= lim.total
                return (
                  <div key={lim.label} style={{ marginBottom: i < limits.length - 1 ? 14 : 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 500 }}>{lim.label}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ch)' }}>{lim.used} of {lim.total}{lim.unit}</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--bd)', borderRadius: 2, overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.34 + i * 0.08, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                        style={{ height: '100%', borderRadius: 2, background: atMax ? 'var(--red)' : 'var(--tc)' }} />
                    </div>
                  </div>
                )
              })}
              <p onClick={() => router.push('/upgrade')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--tc)', textAlign: 'center', marginTop: 16, cursor: 'pointer' }}>
                Upgrade to Pro for unlimited →
              </p>
            </div>
          ) : (
            <div style={{
              background: 'var(--green-l)', border: '1px solid #A8D8B8',
              borderRadius: 18, padding: '16px 18px', marginBottom: 24,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 16 }}>✓</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', margin: 0 }}>SabiOS Pro</p>
                <p style={{ fontSize: 11, color: 'var(--mid)', margin: 0 }}>Unlimited memory, people, habits and focus blocks</p>
              </div>
            </div>
          )}
        </motion.div>

        <p style={{ fontSize: 11, color: 'var(--st)', textAlign: 'center', lineHeight: 1.7 }}>
          If anything here is wrong,<br />just tell me in chat and I&apos;ll update it.
        </p>
      </motion.div>
    </div>
  )
}
