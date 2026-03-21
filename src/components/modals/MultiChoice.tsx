'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'

interface MultiChoiceProps {
  options: string[]
  onSubmit: (selected: string[]) => void
  instruction?: string
  submitLabel?: string
}

export function MultiChoice({
  options,
  onSubmit,
  instruction = 'Select all that apply',
  submitLabel = 'Confirm selection',
}: MultiChoiceProps) {
  const [sel, setSel] = useState<Set<string>>(new Set())

  const toggle = (opt: string) =>
    setSel(prev => {
      const next = new Set(prev)
      if (next.has(opt)) next.delete(opt)
      else next.add(opt)
      return next
    })

  const ready = sel.size > 0

  return (
    <div>
      <p style={{
        fontSize: 11, color: 'var(--st)', fontWeight: 500,
        marginBottom: 12, letterSpacing: '0.2px',
      }}>
        {instruction}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
        {options.map((opt, i) => {
          const on = sel.has(opt)
          return (
            <motion.button
              key={opt}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggle(opt)}
              style={{
                fontSize: 14,
                fontWeight: on ? 600 : 500,
                color: on ? 'var(--bl)' : 'var(--mid)',
                background: on ? 'var(--bl-l)' : 'var(--ww)',
                border: `1.5px solid ${on ? 'var(--bl)' : 'var(--bd)'}`,
                borderRadius: 13,
                padding: '12px 16px',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'Outfit, sans-serif',
                transition: 'all 0.15s ease',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 13,
              }}
            >
              {/* Checkbox */}
              <motion.div
                animate={{
                  background: on ? 'var(--bl)' : 'var(--sf)',
                  borderColor: on ? 'var(--bl)' : 'var(--bd)',
                }}
                style={{
                  width: 20, height: 20, borderRadius: 6,
                  border: '1.5px solid var(--bd)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'all 0.15s',
                }}
              >
                {on && (
                  <motion.svg
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    width="10" height="8" viewBox="0 0 10 8" fill="none"
                  >
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round"/>
                  </motion.svg>
                )}
              </motion.div>
              {opt}
            </motion.button>
          )
        })}
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        animate={{
          background: ready ? 'var(--bl)' : 'var(--bd)',
          boxShadow: ready ? '0 4px 18px rgba(61,122,181,.28)' : 'none',
        }}
        transition={{ duration: 0.2 }}
        disabled={!ready}
        onClick={() => onSubmit(Array.from(sel))}
        style={{
          width: '100%',
          color: 'white',
          fontFamily: 'Outfit, sans-serif',
          fontSize: 15, fontWeight: 700,
          border: 'none', borderRadius: 14,
          padding: '15px',
          cursor: ready ? 'pointer' : 'default',
        }}
      >
        {submitLabel}
      </motion.button>
    </div>
  )
}
