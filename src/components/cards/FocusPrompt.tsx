'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface FocusPromptProps {
  taskName: string
  taskContext: string
  suggestedDuration: number
  alternativeDuration?: number
  delay?: number
}

export function FocusPrompt({
  taskName, taskContext,
  suggestedDuration, alternativeDuration,
  delay = 0,
}: FocusPromptProps) {
  const router = useRouter()

  const start = (mins: number) => {
    router.push(
      `/focus?task=${encodeURIComponent(taskName)}&duration=${mins}`
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24, delay }}
      style={{
        background: 'var(--sf)',
        border: '1px solid var(--bd)',
        borderRadius: 20,
        padding: '16px 18px',
        boxShadow: '0 1px 6px rgba(26,22,16,.06)',
      }}
    >
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 9, fontWeight: 500,
        color: 'var(--tc)', letterSpacing: '1.8px',
        textTransform: 'uppercase', marginBottom: 6,
      }}>
        Focus block
      </p>

      <p style={{
        fontSize: 16, fontWeight: 700,
        color: 'var(--ch)', marginBottom: 3,
        letterSpacing: '-0.3px',
      }}>
        {taskName}
      </p>

      <p style={{
        fontSize: 12, color: 'var(--mid)',
        marginBottom: 14,
      }}>
        {taskContext}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => start(suggestedDuration)}
          style={{
            background: 'var(--tc)', color: 'white',
            fontFamily: 'Outfit, sans-serif',
            fontSize: 12, fontWeight: 700,
            border: 'none', borderRadius: 10,
            padding: '9px 18px', cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(196,87,42,.28)',
          }}
        >
          {suggestedDuration} min session
        </motion.button>

        {alternativeDuration && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => start(alternativeDuration)}
            style={{
              background: 'var(--tc-l)',
              border: '1px solid var(--tc-m)',
              color: 'var(--tc)',
              fontFamily: 'Outfit, sans-serif',
              fontSize: 12, fontWeight: 600,
              borderRadius: 10,
              padding: '9px 18px', cursor: 'pointer',
            }}
          >
            {alternativeDuration} min
          </motion.button>
        )}
      </div>
    </motion.div>
  )
}
