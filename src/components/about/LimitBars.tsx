'use client'
import { motion } from 'framer-motion'

interface LimitBar {
  label: string
  current: number
  limit: number
}

interface LimitBarsProps {
  bars: LimitBar[]
}

export function LimitBars({ bars }: LimitBarsProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {bars.map((bar, i) => {
        const pct = Math.min((bar.current / bar.limit) * 100, 100)
        const isNearLimit = pct >= 80
        
        return (
          <motion.div
            key={bar.label}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: 'var(--ch)', fontWeight: 600, fontFamily: 'Outfit' }}>
                {bar.label}
              </span>
              <span style={{ fontSize: 12, color: isNearLimit ? 'var(--tc)' : 'var(--st)', fontFamily: 'DM Mono' }}>
                {bar.current}/{bar.limit}
              </span>
            </div>
            <div style={{
              height: 6, borderRadius: 3,
              background: 'var(--bd)', overflow: 'hidden'
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ delay: 0.2 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
                style={{
                  height: '100%', borderRadius: 3,
                  background: isNearLimit
                    ? 'linear-gradient(90deg, var(--tc), #D4793A)'
                    : 'linear-gradient(90deg, var(--mu), var(--tc))'
                }}
              />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
