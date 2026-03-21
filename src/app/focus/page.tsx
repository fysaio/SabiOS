'use client'
import { motion } from 'framer-motion'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useCallback, Suspense } from 'react'

function FocusContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Extract configuration from URL
  const requestedDuration = searchParams.get('duration') ? parseInt(searchParams.get('duration')!) : 25
  const taskText = searchParams.get('task') || null

  const durationSecs = requestedDuration * 60
  const [timeLeft, setTimeLeft] = useState(durationSecs)
  const [isCompleted, setIsCompleted] = useState(false)

  // Document active session for writing
  const handleSessionEnd = useCallback(async (sessionStatus: 'completed' | 'broken') => {
    try {
      await fetch('/api/focus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration_actual: Math.floor((durationSecs - timeLeft) / 60),
          status: sessionStatus,
          task_id: null 
        })
      })
    } catch(e) { console.error('Failed to log focus:', e) }
    
    router.push('/chat')
  }, [durationSecs, timeLeft, router])

  useEffect(() => {
    if (timeLeft <= 0) {
      if (!isCompleted) {
        setIsCompleted(true)
        handleSessionEnd('completed')
      }
      return
    }

    const timer = setInterval(() => {
      setTimeLeft(t => Math.max(0, t - 1))
    }, 1000)
    
    return () => clearInterval(timer)
  }, [timeLeft, isCompleted, handleSessionEnd])

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const progress = ((durationSecs - timeLeft) / durationSecs) * 100

  return (
    <PhoneFrame>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{
          height: '100dvh', background: 'var(--ch)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          color: 'white', position: 'relative',
        }}
      >
        <div style={{ position: 'relative', width: 260, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Progress Ring */}
          <svg width="260" height="260" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
            <circle 
              cx="130" cy="130" r="120" 
              fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" 
            />
            <circle 
              cx="130" cy="130" r="120" 
              fill="none" stroke="var(--tc)" strokeWidth="6"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
              strokeLinecap="round"
            />
          </svg>

          {/* Time Display */}
          <div style={{ textAlign: 'center' }}>
            <motion.p 
              key={`${mins}:${secs}`}
              initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              style={{ 
                fontFamily: 'DM Mono, monospace', fontSize: 56, 
                fontWeight: 500, letterSpacing: '-2px', margin: 0 
              }}
            >
              {mins}:{secs.toString().padStart(2, '0')}
            </motion.p>
            <p style={{ fontSize: 13, color: 'var(--st)', marginTop: 4, opacity: 0.8 }}>
              {taskText ? taskText : 'Deep work active'}
            </p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSessionEnd('broken')}
          style={{
            position: 'absolute', bottom: 50,
            background: 'rgba(255,255,255,0.1)',
            border: 'none', borderRadius: 100,
            padding: '14px 28px', color: 'white',
            fontSize: 14, fontWeight: 700, fontFamily: 'Outfit',
            cursor: 'pointer'
          }}
        >
          Break Focus
        </motion.button>
      </motion.div>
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
