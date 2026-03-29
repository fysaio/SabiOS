'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { haptic } from '@/lib/haptics'

interface SingleChoiceProps {
  title?: string
  options: string[]
  onSelect: (value: string) => void
  showFreeText?: boolean
  freeTextPlaceholder?: string
}

export function SingleChoice({
  options,
  onSelect,
  showFreeText = true,
  freeTextPlaceholder = 'Or type your own answer...',
}: SingleChoiceProps) {
  const [picked, setPicked] = useState<string | null>(null)

  const choose = (opt: string) => {
    haptic('light')
    setPicked(opt)
    // brief visual confirmation then close
    setTimeout(() => onSelect(opt), 420)
  }

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 12 }}>
        {options.map((opt, i) => {
          const active = picked === opt
          return (
            <motion.button
              key={opt}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.055 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => choose(opt)}
              style={{
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                color: active ? 'var(--tc)' : 'var(--mid)',
                background: active ? 'var(--tc-l)' : 'var(--ww)',
                border: `1.5px solid ${active ? 'var(--tc)' : 'var(--bd)'}`,
                borderRadius: 13,
                padding: '14px 16px',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'Outfit, sans-serif',
                transition: 'all 0.15s ease',
                width: '100%',
              }}
            >
              {opt}
            </motion.button>
          )
        })}
      </div>

      {showFreeText && (
        <input
          placeholder={freeTextPlaceholder}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              const v = (e.target as HTMLInputElement).value.trim()
              if (v) onSelect(v)
            }
          }}
          style={{
            width: '100%',
            background: 'var(--ww)',
            border: '1.5px solid var(--bd)',
            borderRadius: 13,
            padding: '12px 14px',
            fontFamily: 'Outfit, sans-serif',
            fontSize: 13,
            color: 'var(--ch)',
            outline: 'none',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--tc)'
            e.target.style.boxShadow   = '0 0 0 3px rgba(196,87,42,.08)'
          }}
          onBlur={e => {
            e.target.style.borderColor = 'var(--bd)'
            e.target.style.boxShadow   = 'none'
          }}
        />
      )}
    </div>
  )
}
