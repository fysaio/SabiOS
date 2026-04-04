'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'

interface ReminderCardProps {
  action: string
  suggestedTime: string
  personName?: string
  onConfirm: (time: string) => void
  onDismiss: () => void
  delay?: number
}

export function ReminderCard({
  action, suggestedTime, personName,
  onConfirm, onDismiss, delay = 0,
}: ReminderCardProps) {
  const [confirmed, setConfirmed] = useState(false)
  const isEven = (personName?.charCodeAt(0) ?? 0) % 2 === 0

  const handleConfirm = async () => {
    setConfirmed(true)
    await fetch('/api/notifications/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, time: suggestedTime, type: 'reminder_confirm' }),
    })
    setTimeout(() => onConfirm(suggestedTime), 800)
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
        color: 'var(--tc)', letterSpacing: '1.8px',
        textTransform: 'uppercase', marginBottom: 10,
      }}>
        Reminder
      </p>

      {personName && (
        <div style={{
          display: 'flex', alignItems: 'center',
          gap: 10, marginBottom: 10,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: isEven ? 'var(--tc-l)' : 'var(--bl-l)',
            color: isEven ? 'var(--tc)' : 'var(--bl)',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12, fontWeight: 700, flexShrink: 0,
          }}>
            {personName.charAt(0)}
          </div>
          <p style={{
            fontSize: 13, fontWeight: 600,
            color: 'var(--ch)', margin: 0,
          }}>
            {personName}
          </p>
        </div>
      )}

      <p style={{
        fontSize: 16, fontWeight: 700,
        color: 'var(--ch)', marginBottom: 3,
        letterSpacing: '-0.3px',
      }}>
        {action}
      </p>

      <p style={{ fontSize: 12, color: 'var(--mid)', marginBottom: 14 }}>
        {suggestedTime}
      </p>

      {confirmed ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px',
            background: 'var(--green-l)',
            borderRadius: 10, width: 'fit-content',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--green)' }}>
            Reminder set
          </span>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleConfirm}
            style={{
              display: 'inline-flex', alignItems: 'center',
              padding: '8px 16px', borderRadius: 100,
              background: 'var(--tc-l)', color: 'var(--tc)',
              border: '1px solid var(--tc-m)',
              fontSize: 12, fontWeight: 700,
              fontFamily: 'Outfit, sans-serif', cursor: 'pointer',
            }}
          >
            Set reminder
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onDismiss}
            style={{
              fontSize: 12, color: 'var(--st)',
              background: 'none', border: 'none',
              cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
              padding: '12px 14px',
            }}
          >
            Not now
          </motion.button>
        </div>
      )}
    </motion.div>
  )
}
