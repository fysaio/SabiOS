'use client'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface StreakDotsProps {
  count: number
  total?: number
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export function StreakDots({
  count,
  total = 7,
  size = 'md',
  showLabel = false,
}: StreakDotsProps) {
  const dotSize = size === 'sm' ? 16 : 20
  const radius  = size === 'sm' ? 4  : 5
  const filled  = count % total === 0 && count > 0 ? total : count % total
  const showFlame = count >= 14

  const [displayCount, setDisplayCount] = useState(0)
  useEffect(() => {
    if (!showLabel) return
    let i = 0
    const t = setInterval(() => {
      i++
      setDisplayCount(i)
      if (i >= count) clearInterval(t)
    }, 80)
    return () => clearInterval(t)
  }, [count, showLabel])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
      <div style={{ display: 'flex', gap: 5 }}>
        {Array.from({ length: total }, (_, i) => {
          const on = i < filled
          return (
            <motion.div
              key={i}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: 'spring', stiffness: 400, damping: 22,
                delay: i * 0.04,
              }}
              style={{
                width: dotSize, height: dotSize,
                borderRadius: radius,
                background: on ? 'var(--tc)' : 'var(--st-l)',
                border: `1px solid ${on ? 'var(--tc)' : 'var(--bd)'}`,
              }}
            />
          )
        })}
      </div>

      {showLabel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          style={{ display: 'flex', alignItems: 'center', gap: 4 }}
        >
          {showFlame && <span style={{ fontSize: 12 }}>🔥</span>}
          {count === 0 ? (
            <span style={{
              fontSize: 10, color: 'var(--st)',
              fontFamily: 'DM Mono, monospace', letterSpacing: '0.5px',
            }}>
              Start your streak today
            </span>
          ) : (
            <span style={{
              fontSize: 10, color: 'var(--st)',
              fontFamily: 'DM Mono, monospace', letterSpacing: '0.5px',
            }}>
              <span style={{
                color: 'var(--ch)', fontWeight: 700, fontSize: 13,
              }}>
                {displayCount}
              </span>
              {' '}day streak
            </span>
          )}
        </motion.div>
      )}
    </div>
  )
}
