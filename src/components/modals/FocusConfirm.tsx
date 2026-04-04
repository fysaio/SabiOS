'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { haptic } from '@/lib/haptics'

interface FocusConfirmProps {
  taskName: string
  duration: number
  context?: string
  onDismiss: () => void
}

export function FocusConfirm({ taskName, duration, context, onDismiss }: FocusConfirmProps) {
  const router = useRouter()

  const start = () => {
    haptic('medium')
    onDismiss()
    setTimeout(() => {
      router.push(`/focus?task=${encodeURIComponent(taskName)}&duration=${duration}`)
    }, 280)
  }

  return (
    <div>
      <div style={{
        background: 'var(--ww)', border: '1px solid var(--bd)',
        borderRadius: 18, padding: '18px 20px', marginBottom: 16,
      }}>
        <p style={{
          fontFamily: 'DM Mono, monospace', fontSize: 9, fontWeight: 500,
          color: 'var(--tc)', letterSpacing: '2px',
          textTransform: 'uppercase', margin: '0 0 6px',
        }}>
          Locking in
        </p>
        <p style={{
          fontSize: 20, fontWeight: 900, color: 'var(--ch)',
          margin: '0 0 4px', letterSpacing: '-0.5px', lineHeight: 1.2,
        }}>
          {taskName}
        </p>
        {context && (
          <p style={{ fontSize: 12, color: 'var(--mid)', margin: '0 0 10px' }}>
            {context}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 8 }}>
          <span style={{
            fontSize: 40, fontWeight: 900, color: 'var(--tc)',
            letterSpacing: '-2px', lineHeight: 1,
          }}>
            {duration}
          </span>
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: 11, color: 'var(--st)', letterSpacing: '1px',
          }}>
            minutes
          </span>
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={start}
        style={{
          width: '100%', background: 'var(--tc)', color: 'white',
          fontFamily: 'Outfit, sans-serif', fontSize: 17, fontWeight: 700,
          border: 'none', borderRadius: 16, padding: '18px', cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(196,87,42,.32)',
          letterSpacing: '-0.2px', marginBottom: 10,
        }}
      >
        Start focus →
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={onDismiss}
        style={{
          width: '100%', textAlign: 'center', fontSize: 13, color: 'var(--st)',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'Outfit, sans-serif', padding: '14px',
        }}
      >
        Not now
      </motion.button>
    </div>
  )
}
