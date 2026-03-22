'use client'
import { useEffect, useState, useCallback, Suspense } from 'react'
import { motion } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { ModalSheet } from '@/components/modals/ModalSheet'
import { SingleChoice } from '@/components/modals/SingleChoice'

function FocusContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const task = searchParams.get('task') ?? 'Focus session'
  const requestedDuration = searchParams.get('duration') ? parseInt(searchParams.get('duration')!) : 25
  const totalSeconds = requestedDuration * 60

  const [secs, setSecs] = useState(totalSeconds)
  const [running, setRunning] = useState(true)
  const [done, setDone] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const streakDots = Array.from({ length: 7 }, (_, i) => i < 5)

  useEffect(() => {
    if (!running || secs <= 0) return
    const t = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [running, secs])

  const handleSessionComplete = useCallback(async () => {
    if (done) return
    setRunning(false)
    setDone(true)
    try {
      await fetch('/api/focus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration_actual: Math.round((totalSeconds - secs) / 60),
          status: secs <= 0 ? 'completed' : 'ended_early',
          task_id: null,
        }),
      })
    } catch (e) { console.error('Failed to log focus:', e) }
    setShowModal(true)
  }, [done, totalSeconds, secs])

  useEffect(() => {
    if (secs <= 0 && !done) handleSessionComplete()
  }, [secs, done, handleSessionComplete])

  const mins = Math.floor(secs / 60)
  const seconds = secs % 60
  const progress = (totalSeconds - secs) / totalSeconds

  const handleQuality = (answer: string) => {
    setShowModal(false)
    router.push(`/chat?session=complete&task=${encodeURIComponent(task)}&answer=${encodeURIComponent(answer)}&duration=${requestedDuration}`)
  }

  return (
    <PhoneFrame>
      <div style={{
        height: '100dvh',
        background: 'var(--ww)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Outfit, sans-serif',
        position: 'relative',
      }}>
        {/* Ambient glow */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(196,87,42,.05) 0%, transparent 60%)',
        }} />

        {/* Top bar */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          padding: '14px 20px 0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: 13, fontWeight: 500, color: 'var(--mid)',
          }}>
            {new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '-0.5px', opacity: 0.2 }}>
            <span style={{ color: 'var(--tc)' }}>Sabi</span>
            <span style={{ color: 'var(--bl)' }}>OS</span>
          </span>
          <span style={{ fontSize: 10, color: 'var(--st)' }}>●●●</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {/* Task name */}
          <p style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: 10, fontWeight: 500,
            color: 'var(--mid)', letterSpacing: '2.5px',
            textTransform: 'uppercase',
            marginBottom: 36, textAlign: 'center',
          }}>
            {task.toUpperCase()}
          </p>

          {/* Timer ring — uses existing RingTimer with adapted props */}
          <div style={{ position: 'relative', width: 260, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="260" height="260" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="130" cy="130" r="120" fill="none" stroke="var(--bd)" strokeWidth="6" />
              <circle
                cx="130" cy="130" r="120"
                fill="none" stroke="var(--tc)" strokeWidth="6"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
                strokeLinecap="round"
              />
            </svg>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontFamily: 'DM Mono, monospace', fontSize: 56,
                fontWeight: 500, letterSpacing: '-2px', margin: 0,
                color: 'var(--ch)',
              }}>
                {mins}:{seconds.toString().padStart(2, '0')}
              </p>
            </div>
          </div>

          <p style={{
            fontSize: 12, color: 'var(--mid)',
            marginTop: 24, marginBottom: 28, textAlign: 'center',
          }}>
            {requestedDuration} min session &nbsp;·&nbsp; {running ? 'locked in' : done ? 'complete' : 'paused'}
          </p>

          {/* Streak dots */}
          <div style={{ display: 'flex', gap: 7, marginBottom: 36 }}>
            {streakDots.map((on, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                style={{
                  width: 20, height: 20, borderRadius: 5,
                  background: on ? 'var(--tc)' : 'var(--st-l)',
                  border: `1px solid ${on ? 'var(--tc)' : 'var(--bd)'}`,
                }}
              />
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSessionComplete}
            style={{
              background: 'var(--tc)', color: 'white',
              fontFamily: 'Outfit, sans-serif',
              fontSize: 15, fontWeight: 700,
              border: 'none', borderRadius: 16,
              padding: '16px 52px', cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(196,87,42,.30)',
            }}
          >
            End session
          </motion.button>

          <button
            onClick={() => setRunning(r => !r)}
            style={{
              marginTop: 14, fontFamily: 'Outfit, sans-serif',
              fontSize: 13, color: 'var(--st)',
              background: 'none', border: 'none', cursor: 'pointer',
            }}
          >
            {running ? 'Need a break?' : 'Resume'}
          </button>
        </motion.div>

        {/* Post-session quality check modal */}
        <ModalSheet
          open={showModal}
          badgeLabel="Session complete"
          badgeVariant="single"
          question={`Did you finish ${task}?`}
        >
          <div style={{
            background: 'var(--st-l)', borderRadius: 14,
            padding: '12px 14px', marginBottom: 14,
          }}>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: 9, fontWeight: 500,
              color: 'var(--tc)', letterSpacing: '1.5px',
              textTransform: 'uppercase', marginBottom: 6,
            }}>
              Session complete
            </p>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--ch)', marginBottom: 2 }}>
              {Math.round((totalSeconds - secs) / 60)} min logged
            </p>
            <p style={{ fontSize: 11, color: 'var(--mid)' }}>
              {task}
            </p>
            <div style={{ display: 'flex', gap: 5, marginTop: 10 }}>
              {streakDots.map((on, i) => (
                <div key={i} style={{
                  width: 18, height: 18, borderRadius: 4,
                  background: on ? 'var(--tc)' : 'var(--st-l)',
                  border: `1px solid ${on ? 'var(--tc)' : 'var(--bd)'}`,
                }} />
              ))}
            </div>
          </div>

          <SingleChoice
            options={[
              "Yes — it's done",
              'Mostly done, need more time',
              'Got stuck, need help',
            ]}
            onSelect={handleQuality}
            showFreeText={true}
            freeTextPlaceholder="Tell me what happened..."
          />
        </ModalSheet>
      </div>
    </PhoneFrame>
  )
}

export default function FocusPage() {
  return (
    <Suspense fallback={<div style={{ padding: 20, textAlign: 'center' }}>Loading timer...</div>}>
      <FocusContent />
    </Suspense>
  )
}
