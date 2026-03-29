'use client'
import { memo } from 'react'
import { motion } from 'framer-motion'

const springTransition = { type: 'spring' as const, stiffness: 320, damping: 26 }

export const UserBubble = memo(function UserBubble({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...springTransition, delay }}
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
