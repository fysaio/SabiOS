'use client'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { StreakDots } from '@/components/ui/StreakDots'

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

const DOT: Record<SummaryItem['type'], string> = {
  done:    'var(--tc)',
  moved:   'var(--bl)',
  carried: 'var(--st)',
}

export function DaySummary({
  dayLabel, items, streakCount, delay = 0,
}: DaySummaryProps) {
  const [displayStreak, setDisplayStreak] = useState(0)

  useEffect(() => {
    let i = 0
    const t = setInterval(() => {
      i++
      setDisplayStreak(i)
      if (i >= streakCount) clearInterval(t)
    }, 80)
    return () => clearInterval(t)
  }, [streakCount])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24, delay }}
      style={{
        background: 'var(--sf)',
        border: '1px solid var(--bd)',
        borderRadius: 22,
        padding: '18px',
        boxShadow: '0 1px 6px rgba(26,22,16,.06)',
      }}
    >
      {/* Header */}
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 9, fontWeight: 500,
        color: 'var(--tc)', letterSpacing: '2px',
        textTransform: 'uppercase', marginBottom: 14,
      }}>
        {dayLabel}
      </p>

      {/* Items */}
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + i * 0.07 }}
          style={{
            display: 'flex', alignItems: 'flex-start',
            gap: 10, marginBottom: 9,
          }}
        >
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: DOT[item.type],
            flexShrink: 0, marginTop: 4,
          }} />
          <p style={{
            fontSize: 13, color: 'var(--mid)',
            lineHeight: 1.5, margin: 0,
          }}>
            {item.text}
          </p>
        </motion.div>
      ))}

      {/* Divider */}
      <div style={{ height: 1, background: 'var(--bd)', margin: '12px 0' }} />

      {/* Streak row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <p style={{
            fontSize: 26, fontWeight: 900,
            letterSpacing: '-1px', color: 'var(--ch)',
            margin: 0, lineHeight: 1,
          }}>
            <span style={{ color: 'var(--tc)' }}>{displayStreak}</span>
            {' '}day{streakCount !== 1 ? 's' : ''}
          </p>
          <p style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: 10, color: 'var(--st)',
            letterSpacing: '0.5px', marginTop: 3,
          }}>
            execution streak
          </p>
        </div>
        <StreakDots count={streakCount} size="md" showLabel={false} />
      </div>
    </motion.div>
  )
}
