'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { haptic } from '@/lib/haptics'

interface TaskCardProps {
  taskText: string
  urgency?: 'high' | 'medium' | 'low' | string
  onAdd: () => void
  onIgnore: () => void
  delay?: number
}

const URGENCY: Record<string, { bg: string; color: string; label: string }> = {
  high:   { bg: 'var(--red-l)',   color: 'var(--red)',   label: 'High priority' },
  medium: { bg: 'var(--amber-l)', color: 'var(--amber)', label: 'Medium priority' },
  low:    { bg: 'var(--green-l)', color: 'var(--green)', label: 'Low priority' },
}

export function TaskCard({
  taskText,
  urgency = 'medium',
  onAdd,
  onIgnore,
  delay = 0,
}: TaskCardProps) {
  const [adding, setAdding] = useState(false)
  const u = URGENCY[urgency] || URGENCY['medium']

  const handleAdd = async () => {
    haptic('success')
    setAdding(true)
    await fetch('/api/memory/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ additions: [{ task: taskText, urgency }] }),
    })
    setTimeout(onAdd, 300)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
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
        color: 'var(--tc)',
        letterSpacing: '1.8px', textTransform: 'uppercase',
        marginBottom: 8,
      }}>
        ADD TO LIST
      </p>

      <p style={{
        fontSize: 16, fontWeight: 700,
        color: 'var(--ch)', marginBottom: 8,
        letterSpacing: '-0.3px',
      }}>
        {taskText}
      </p>

      <div style={{
        display: 'inline-flex', alignItems: 'center',
        padding: '4px 10px', borderRadius: 100,
        background: u.bg, marginBottom: 16,
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: u.color }}>
          {u.label}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleAdd}
          disabled={adding}
          style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '8px 16px', borderRadius: 100,
            background: 'var(--tc)', color: 'white',
            border: 'none',
            fontSize: 12, fontWeight: 700,
            fontFamily: 'Outfit, sans-serif', cursor: adding ? 'default' : 'pointer',
          }}
        >
          {adding ? 'Adding...' : 'Add task'}
        </motion.button>
        <button
          onClick={onIgnore}
          style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '8px 16px', borderRadius: 100,
            background: 'var(--st-l)', color: 'var(--st)',
            border: 'none',
            fontSize: 12, fontWeight: 700,
            fontFamily: 'Outfit, sans-serif', cursor: 'pointer',
          }}
        >
          Ignore
        </button>
      </div>
    </motion.div>
  )
}
