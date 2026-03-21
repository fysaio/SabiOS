'use client'
import { motion } from 'framer-motion'

interface SummaryItem {
  text: string
  type: 'done' | 'moved' | 'carried'
}

interface DaySummaryProps {
  dayLabel: string
  items: SummaryItem[]
  streakCount: number
  delay?: number
}

const DOT_COLOR = {
  done:    'var(--tc)',
  moved:   'var(--bl)',
  carried: 'var(--st)',
}

export function DaySummary({ dayLabel, items, streakCount, delay = 0 }: DaySummaryProps) {
  const dots = Array.from({ length: 7 }, (_, i) => i < streakCount % 7)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24, delay }}
      style={{
        background: 'var(--sf)',
        border: '1px solid var(--bd)',
        borderRadius: 22,
        padding: '18px 18px',
        boxShadow: '0 1px 6px rgba(26,22,16,.06)',
      }}
    >
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 9, fontWeight: 500,
        color: 'var(--tc)', letterSpacing: '2px',
        textTransform: 'uppercase', marginBottom: 14,
      }}>
        {dayLabel}
      </p>

      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + i * 0.07 }}
          style={{
            display: 'flex', alignItems: 'flex-start',
            gap: 10, marginBottom: 10,
          }}
        >
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: DOT_COLOR[item.type],
            flexShrink: 0, marginTop: 4,
          }} />
          <p style={{
            fontSize: 13, color: 'var(--mid)', lineHeight: 1.5, margin: 0,
          }}>
            {item.text}
          </p>
        </motion.div>
      ))}

      {/* Divider */}
      <div style={{ height: 1, background: 'var(--bd)', margin: '12px 0' }} />

      {/* Streak */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{
            fontSize: 26, fontWeight: 900, letterSpacing: '-1px', color: 'var(--ch)',
          }}>
            <span style={{ color: 'var(--tc)' }}>{streakCount}</span> day{streakCount !== 1 ? 's' : ''}
          </span>
          <p style={{ fontSize: 10, color: 'var(--st)', marginTop: 1, fontFamily: 'DM Mono, monospace', letterSpacing: '0.5px' }}>
            execution streak
          </p>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          {dots.map((on, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: delay + 0.3 + i * 0.05 }}
              style={{
                width: 18, height: 18, borderRadius: 5,
                background: on ? 'var(--tc)' : 'var(--st-l)',
                border: `1px solid ${on ? 'var(--tc)' : 'var(--bd)'}`,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
