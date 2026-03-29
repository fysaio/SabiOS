'use client'
import { motion } from 'framer-motion'

interface PeoplePingProps {
  name: string
  relationship: string
  context: string
  actionLabel?: string
  onAction?: () => void
  delay?: number
}

export function PeoplePing({
  name, relationship, context,
  actionLabel, onAction, delay = 0,
}: PeoplePingProps) {
  const initial  = name.charAt(0).toUpperCase()
  const isEven   = name.charCodeAt(0) % 2 === 0
  const btnLabel = actionLabel ?? `Message ${name.split(' ')[0]} now`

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
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: 12, marginBottom: 10,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: isEven ? 'var(--tc-l)' : 'var(--bl-l)',
          color: isEven ? 'var(--tc)' : 'var(--bl)',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center',
          fontSize: 15, fontWeight: 700, flexShrink: 0,
        }}>
          {initial}
        </div>
        <div>
          <p style={{
            fontSize: 15, fontWeight: 700,
            color: 'var(--ch)', margin: 0,
          }}>
            {name}
          </p>
          <p style={{
            fontSize: 11, color: 'var(--st)', margin: 0,
          }}>
            {relationship}
          </p>
        </div>
      </div>

      <p style={{
        fontSize: 13, color: 'var(--mid)',
        lineHeight: 1.55, marginBottom: 14,
      }}>
        {context}
      </p>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onAction}
        style={{
          display: 'inline-flex', alignItems: 'center',
          padding: '8px 16px', borderRadius: 100,
          background: 'var(--tc-l)', color: 'var(--tc)',
          border: '1px solid var(--tc-m)',
          fontSize: 12, fontWeight: 700,
          fontFamily: 'Outfit, sans-serif', cursor: 'pointer',
        }}
      >
        {btnLabel}
      </motion.button>
    </motion.div>
  )
}
