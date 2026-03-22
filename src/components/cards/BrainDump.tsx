'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'

interface BrainDumpProps {
  onSubmit: (text: string) => void
}

export function BrainDump({ onSubmit }: BrainDumpProps) {
  const [text, setText] = useState('')
  const ready = text.trim().length > 0

  return (
    <div>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        autoFocus
        placeholder="I've got the report, church stuff, the app build, Tracy's feedback, mum hasn't heard from me in a week..."
        rows={6}
        style={{
          width: '100%',
          background: 'var(--ww)',
          border: '1.5px solid var(--bd)',
          borderRadius: 14,
          padding: '14px 16px',
          fontFamily: 'Outfit, sans-serif',
          fontSize: 14, color: 'var(--ch)',
          lineHeight: 1.65,
          resize: 'none',
          outline: 'none',
          marginBottom: 12,
          transition: 'border-color 0.2s, box-shadow 0.2s',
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
        whileTap={{ scale: 0.97 }}
        disabled={!ready}
        onClick={() => onSubmit(text.trim())}
        animate={{
          background: ready ? 'var(--tc)' : 'var(--bd)',
          boxShadow: ready
            ? '0 4px 16px rgba(196,87,42,.25)'
            : 'none',
        }}
        transition={{ duration: 0.2 }}
        style={{
          width: '100%', color: 'white',
          fontFamily: 'Outfit, sans-serif',
          fontSize: 15, fontWeight: 700,
          border: 'none', borderRadius: 14,
          padding: '15px', cursor: ready ? 'pointer' : 'default',
        }}
      >
        Done
      </motion.button>
    </div>
  )
}
