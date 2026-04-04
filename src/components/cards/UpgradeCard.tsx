'use client'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface UpgradeCardProps {
  featureHit: string
  currentUsage: string
  delay?: number
  onDismiss: () => void
}

export function UpgradeCard({
  featureHit, currentUsage, delay = 0, onDismiss,
}: UpgradeCardProps) {
  const router = useRouter()

  const dismiss = () => {
    const until = Date.now() + 7 * 24 * 60 * 60 * 1000
    localStorage.setItem('upgrade_dismissed_until', String(until))
    onDismiss()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24, delay }}
      style={{
        background: 'var(--tc-l)',
        border: '1px solid var(--tc-m)',
        borderRadius: 20,
        padding: '16px 18px',
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: 6, marginBottom: 8,
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="var(--tc)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: 9, fontWeight: 500,
          color: 'var(--tc)', letterSpacing: '1.5px',
          textTransform: 'uppercase',
        }}>
          Free limit reached
        </span>
      </div>

      <p style={{
        fontSize: 16, fontWeight: 700,
        color: 'var(--ch)', marginBottom: 4,
        letterSpacing: '-0.3px',
      }}>
        Upgrade to Pro
      </p>

      <p style={{
        fontSize: 13, color: 'var(--mid)',
        lineHeight: 1.55, marginBottom: 12,
      }}>
        You tried to {featureHit}. Pro removes all limits.
      </p>

      <div style={{ marginBottom: 14 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginBottom: 5,
        }}>
          <span style={{ fontSize: 11, color: 'var(--mid)' }}>Current usage</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--red)' }}>
            {currentUsage}
          </span>
        </div>
        <div style={{
          height: 4, background: 'var(--bd)',
          borderRadius: 2, overflow: 'hidden',
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: delay + 0.3 }}
            style={{
              height: '100%', background: 'var(--red)',
              borderRadius: 2,
            }}
          />
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={() => router.push('/upgrade')}
        style={{
          width: '100%',
          background: 'var(--tc)', color: 'white',
          fontFamily: 'Outfit, sans-serif',
          fontSize: 14, fontWeight: 700,
          border: 'none', borderRadius: 14,
          padding: '13px', cursor: 'pointer',
          boxShadow: '0 3px 12px rgba(196,87,42,.28)',
          marginBottom: 8,
        }}
      >
        See Pro plans →
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={dismiss}
        style={{
          width: '100%', textAlign: 'center',
          fontSize: 12, color: 'var(--st)',
          background: 'none', border: 'none',
          cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
          padding: '14px',
        }}
      >
        Not now
      </motion.button>
    </motion.div>
  )
}
