'use client'
import { motion } from 'framer-motion'
import { RingTimer } from './RingTimer'

interface FocusScreenProps {
  /** Minutes remaining formatted */
  display: string
  /** Progress 0-1 */
  progress: number
  /** Task label */
  taskText?: string | null
  /** Called when user breaks focus */
  onBreak: () => void
}

export function FocusScreen({ display, progress, taskText, onBreak }: FocusScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{
        height: '100dvh', background: 'var(--ch)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        color: 'white', position: 'relative',
      }}
    >
      <RingTimer
        progress={progress}
        display={display}
        subtitle={taskText || 'Deep work active'}
      />

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onBreak}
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
  )
}
