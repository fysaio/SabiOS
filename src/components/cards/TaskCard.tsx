'use client'
import { motion } from 'framer-motion'

type PillVariant = 'tc' | 'bl' | 'green'

const PILL: Record<PillVariant, { bg: string; color: string; border: string }> = {
  tc:    { bg: 'var(--tc-l)',    color: 'var(--tc)',   border: 'var(--tc-m)'   },
  bl:    { bg: 'var(--bl-l)',    color: 'var(--bl)',   border: 'var(--bl-m)'   },
  green: { bg: 'var(--green-l)', color: 'var(--green)',border: '#A8D8B8'        },
}

interface TaskCardProps {
  eyebrow?: string
  eyebrowVariant?: PillVariant
  title: string
  subtitle?: string
  pillLabel?: string
  pillVariant?: PillVariant
  onPillClick?: () => void
  delay?: number
}

export function TaskCard({
  eyebrow,
  eyebrowVariant = 'tc',
  title,
  subtitle,
  pillLabel,
  pillVariant = 'tc',
  onPillClick,
  delay = 0,
}: TaskCardProps) {
  const pill = PILL[pillVariant]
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
      {eyebrow && (
        <p style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: 9, fontWeight: 500,
          color: PILL[eyebrowVariant].color,
          letterSpacing: '1.8px', textTransform: 'uppercase',
          marginBottom: 6,
        }}>
          {eyebrow}
        </p>
      )}

      <p style={{
        fontSize: 16, fontWeight: 700,
        color: 'var(--ch)', marginBottom: subtitle ? 4 : 0,
        letterSpacing: '-0.3px',
      }}>
        {title}
      </p>

      {subtitle && (
        <p style={{ fontSize: 12, color: 'var(--mid)', lineHeight: 1.55 }}>
          {subtitle}
        </p>
      )}

      {pillLabel && (
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={onPillClick}
          style={{
            marginTop: 12,
            display: 'inline-flex', alignItems: 'center',
            padding: '6px 15px', borderRadius: 100,
            background: pill.bg, color: pill.color,
            border: `1px solid ${pill.border}`,
            fontSize: 11, fontWeight: 700,
            fontFamily: 'Outfit, sans-serif', cursor: 'pointer',
            letterSpacing: '0.2px',
          }}
        >
          {pillLabel}
        </motion.button>
      )}
    </motion.div>
  )
}
