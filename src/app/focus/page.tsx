'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState, useCallback, Suspense } from 'react'
import { motion } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { RingTimer } from '@/components/focus/RingTimer'
import { ModalSheet } from '@/components/modals/ModalSheet'
import { SingleChoice } from '@/components/modals/SingleChoice'
import { StreakDots } from '@/components/ui/StreakDots'
import { haptic } from '@/lib/haptics'

function FocusContent() {
  const router = useRouter()
  const params = useSearchParams()
  const task = params.get('task') ?? 'Focus session'
  const durMins = parseInt(params.get('duration') ?? '60')
  const total = durMins * 60

  const [secs, setSecs] = useState(total)
  const [running, setRunning] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const [clockTime, setClockTime] = useState(
    new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })
  )
  useEffect(() => {
    const t = setInterval(() =>
      setClockTime(new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' }))
    , 30_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!running || secs <= 0) return
    const t = setInterval(() => setSecs(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [running, secs])

  const endSession = useCallback(async (natural = false) => {
    haptic('medium')
    setRunning(false)
    const actualMins = Math.round((total - secs) / 60)
    try {
      await fetch('/api/focus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskName: task,
          durationPlanned: durMins,
          durationActual: actualMins,
          status: natural ? 'completed' : 'ended_early',
        }),
      })
    } catch { /* non-blocking */ }
    setShowModal(true)
  }, [task, durMins, total, secs])

  useEffect(() => {
    if (secs <= 0) endSession(true)
  }, [secs, endSession])

  const handleQuality = (answer: string) => {
    setShowModal(false)
    router.push(
      `/chat?session=complete&task=${encodeURIComponent(task)}&duration=${durMins}&answer=${encodeURIComponent(answer)}`
    )
  }

  const started = new Date(Date.now() - (total - secs) * 1000)
    .toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })
  const now = new Date()
    .toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })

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
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(196,87,42,.05) 0%, transparent 60%)',
      }} />

      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        padding: '14px 20px 0',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, fontWeight: 500, color: 'var(--mid)' }}>
          {clockTime}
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
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2 }}
      >
        <p style={{
          fontFamily: 'DM Mono, monospace', fontSize: 10, fontWeight: 500,
          color: 'var(--mid)', letterSpacing: '2.5px', textTransform: 'uppercase',
          marginBottom: 36, textAlign: 'center', maxWidth: 280,
        }}>
          {task}
        </p>

        <RingTimer secondsRemaining={secs} totalSeconds={total} />

        <p style={{ fontSize: 12, color: 'var(--mid)', marginTop: 24, marginBottom: 28, textAlign: 'center' }}>
          {durMins} min session &nbsp;·&nbsp; {running ? 'locked in' : 'paused'}
        </p>

        <div style={{ marginBottom: 36 }}>
          <StreakDots count={5} size="md" showLabel={false} />
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => endSession(false)}
          style={{
            background: 'var(--tc)', color: 'white',
            fontFamily: 'Outfit, sans-serif', fontSize: 15, fontWeight: 700,
            border: 'none', borderRadius: 16, padding: '16px 52px', cursor: 'pointer',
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

      <ModalSheet
        open={showModal}
        badgeLabel="Session complete"
        badgeVariant="single"
        question={`Did you finish \u2014 ${task}?`}
      >
        <div style={{
          background: 'var(--st-l)', borderRadius: 14,
          padding: '14px 16px', marginBottom: 14,
        }}>
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: 9, fontWeight: 500,
            color: 'var(--tc)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 6,
          }}>
            Session complete
          </p>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--ch)', marginBottom: 3 }}>
            {durMins} min logged
          </p>
          <p style={{ fontSize: 11, color: 'var(--mid)', marginBottom: 10 }}>
            {task} &nbsp;·&nbsp; {started} to {now}
          </p>
          <StreakDots count={5} size="sm" showLabel={false} />
        </div>

        <SingleChoice
          options={[
            "Yes \u2014 it's done",
            'Mostly done, need more time',
            'Got stuck, need help',
          ]}
          onSelect={handleQuality}
          showFreeText={false}
        />
      </ModalSheet>
    </div>
  )
}

export default function FocusPage() {
  return (
    <Suspense fallback={<div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading timer...</div>}>
      <FocusContent />
    </Suspense>
  )
}
