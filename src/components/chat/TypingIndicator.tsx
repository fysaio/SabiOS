'use client'
import { motion } from 'framer-motion'

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      style={{ maxWidth: '88%', alignSelf: 'flex-start' }}
      role="status"
      aria-live="polite"
    >
      <span style={{ position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>SabiOS is typing...</span>
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 9, fontWeight: 500,
        color: 'var(--tc)', letterSpacing: '1.5px',
        textTransform: 'uppercase', marginBottom: 5, paddingLeft: 2,
      }}>
        SabiOS
      </p>
      <div aria-hidden="true" style={{
        background: 'var(--sf)',
        border: '1px solid var(--bd)',
        borderRadius: '4px 20px 20px 20px',
        padding: '15px 18px',
        display: 'inline-flex',
        gap: 5,
        alignItems: 'center',
        boxShadow: '0 1px 6px rgba(26,22,16,.06)',
      }}>
        {[0, 1, 2].map(i => (
          <motion.span
            key={i}
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--st)',
              display: 'block',
            }}
            animate={{
              y: [0, -5, 0],
              background: ['var(--st)', 'var(--tc)', 'var(--st)'],
            }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: i * 0.18,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}
