'use client'
import { useState, useRef } from 'react'
import { motion } from 'framer-motion'

interface InputBarProps {
  placeholder?: string
  onSend: (value: string) => void
  disabled?: boolean
  background?: string
}

export function InputBar({
  placeholder = 'Say something...',
  onSend,
  disabled = false,
  background = 'var(--ww)',
}: InputBarProps) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLInputElement>(null)

  const send = () => {
    const v = value.trim()
    if (!v || disabled) return
    onSend(v)
    setValue('')
    ref.current?.focus()
  }

  const hasText = value.trim().length > 0

  return (
    <div style={{
      padding: '10px 16px max(28px, calc(12px + env(safe-area-inset-bottom)))',
      borderTop: '1px solid var(--bd)',
      flexShrink: 0,
      background,
      position: 'relative',
      zIndex: 10,
    }}>
      <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
        <input
          ref={ref}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            flex: 1,
            background: 'var(--sf)',
            border: '1.5px solid var(--bd)',
            borderRadius: 14,
            padding: '13px 16px',
            fontFamily: 'Outfit, sans-serif',
            fontSize: 14,
            color: 'var(--ch)',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            opacity: disabled ? 0.5 : 1,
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

        <motion.button
          whileTap={{ scale: 0.86 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          onClick={send}
          disabled={!hasText || disabled}
          aria-label="Send message"
          style={{
            width: 44,
            height: 44,
            borderRadius: 13,
            background: hasText ? 'var(--tc)' : 'var(--bd)',
            border: 'none',
            cursor: hasText ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: hasText ? '0 3px 10px rgba(196,87,42,.30)' : 'none',
            transition: 'background 0.2s, box-shadow 0.2s',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </motion.button>
      </div>
    </div>
  )
}
