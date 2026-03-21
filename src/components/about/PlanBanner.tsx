'use client'
import { motion } from 'framer-motion'

interface PlanBannerProps {
  plan: string
  onUpgrade?: () => void
}

export function PlanBanner({ plan, onUpgrade }: PlanBannerProps) {
  const isPro = plan === 'pro'
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px',
        background: isPro ? 'linear-gradient(135deg, #C4572A 0%, #D4793A 100%)' : 'var(--sf)',
        border: isPro ? 'none' : '1px solid var(--bd)',
        borderRadius: 16,
      }}
    >
      <div>
        <p style={{ fontSize: 12, color: isPro ? 'rgba(255,255,255,0.7)' : 'var(--st)', fontFamily: 'DM Mono', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 2 }}>
          Current Plan
        </p>
        <p style={{ fontSize: 18, fontWeight: 800, color: isPro ? 'white' : 'var(--ch)', fontFamily: 'Outfit' }}>
          {plan.charAt(0).toUpperCase() + plan.slice(1)}
        </p>
      </div>
      {!isPro && onUpgrade && (
        <button 
          onClick={onUpgrade}
          style={{
            background: 'var(--tc)', color: 'white', border: 'none',
            borderRadius: 10, padding: '10px 18px',
            fontSize: 13, fontWeight: 700, fontFamily: 'Outfit', cursor: 'pointer'
          }}
        >
          Upgrade
        </button>
      )}
    </motion.div>
  )
}
