'use client'
import { motion } from 'framer-motion'
import { memo } from 'react'

// SabiSpeed optimization:
// UserBubble re-renders on every message append because parent messages array changes.
// Wrapping in React.memo prevents re-rendering old messages where props haven't changed.
export const UserBubble = memo(function UserBubble({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26, delay }}
      style={{ maxWidth: '80%', alignSelf: 'flex-end' }}
    >
      <div style={{
        background: 'var(--tc-l)',
        border: '1px solid var(--tc-m)',
        borderRadius: '20px 4px 20px 20px',
        padding: '13px 16px',
      }}>
        <p style={{
          fontSize: 14,
          color: 'var(--ch)',
          lineHeight: 1.6,
          margin: 0,
          fontWeight: 400,
          whiteSpace: 'pre-wrap',
        }}>
          {text}
        </p>
      </div>
    </motion.div>
  )
})
