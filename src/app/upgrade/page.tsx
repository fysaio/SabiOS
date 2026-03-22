'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

const FEATURES = [
  { dot: 'var(--tc)', text: "1 full year of memory \u2014 everything you've ever told SabiOS" },
  { dot: 'var(--bl)', text: 'Unlimited people tracking with full contact history' },
  { dot: 'var(--tc)', text: 'Unlimited habits and skills tracked simultaneously' },
  { dot: 'var(--bl)', text: 'Unlimited focus blocks \u2014 no daily cap' },
  { dot: 'var(--st)', text: 'Advanced notifications \u2014 smarter and more personal' },
  { dot: 'var(--tc)', text: 'Priority morning briefing \u2014 pre-generated before you wake' },
]

export default function UpgradePage() {
  const router = useRouter()
  const [plan, setPlan] = useState<'monthly' | 'annual'>('monthly')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const onUpgrade = async () => {
    setLoading(true)
    // TODO: Paystack.newTransaction({ ... })
    await new Promise(r => setTimeout(r, 1200))
    setDone(true)
    setTimeout(() => router.push('/chat'), 1400)
  }

  return (
    <div style={{
      width: '100%', height: '100dvh', background: 'var(--ww)',
      display: 'flex', flexDirection: 'column', fontFamily: 'Outfit, sans-serif',
    }}>
      <div style={{
        padding: '14px 20px 0', flexShrink: 0,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => router.back()}
          style={{
            fontSize: 14, fontWeight: 600, color: 'var(--st)',
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif', padding: '6px 0',
          }}
        >
          ← Back
        </motion.button>
        <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '-0.5px' }}>
          <span style={{ color: 'var(--tc)' }}>Sabi</span>
          <span style={{ color: 'var(--bl)' }}>OS</span>
        </span>
        <span style={{ width: 52 }} />
      </div>
      <div style={{ height: 1, background: 'var(--bd)', margin: '12px 0 0', flexShrink: 0 }} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '26px 20px 44px' }}>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}>
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: 10, fontWeight: 500,
            color: 'var(--st)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 8,
          }}>
            Go deeper
          </p>

          <h1 style={{
            fontSize: 38, fontWeight: 900, letterSpacing: '-1.8px', lineHeight: 1, marginBottom: 10,
          }}>
            <span style={{ color: 'var(--tc)' }}>Sabi</span>
            <span style={{ color: 'var(--bl)' }}>OS</span>
            <span style={{ color: 'var(--ch)' }}> Pro</span>
          </h1>

          <p style={{ fontSize: 14, color: 'var(--mid)', lineHeight: 1.65, marginBottom: 28 }}>
            You&apos;ve been showing up.<br />
            Pro gives SabiOS the full picture to show up better.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginBottom: 30 }}>
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 13,
                  padding: '15px 16px', background: 'var(--sf)',
                  border: '1px solid var(--bd)', borderRadius: 17,
                  boxShadow: '0 1px 4px rgba(26,22,16,.05)',
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: f.dot, flexShrink: 0, marginTop: 4 }} />
                <p style={{ fontSize: 13, color: 'var(--mid)', lineHeight: 1.55, margin: 0 }}>{f.text}</p>
              </motion.div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 11, marginBottom: 22 }}>
            {(['monthly', 'annual'] as const).map(p => (
              <motion.button
                key={p}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPlan(p)}
                style={{
                  flex: 1, padding: '18px 12px',
                  background: plan === p ? 'var(--tc-l)' : 'var(--sf)',
                  border: `2px solid ${plan === p ? 'var(--tc)' : 'var(--bd)'}`,
                  borderRadius: 18, cursor: 'pointer',
                  textAlign: 'center', fontFamily: 'Outfit, sans-serif',
                  transition: 'all 0.2s',
                }}
              >
                <p style={{
                  fontFamily: 'DM Mono, monospace', fontSize: 9, fontWeight: 500,
                  color: 'var(--st)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 7,
                }}>
                  {p === 'monthly' ? 'Monthly' : 'Annual'}
                </p>
                <p style={{ fontSize: 30, fontWeight: 900, color: 'var(--ch)', letterSpacing: '-1.2px', lineHeight: 1 }}>
                  {p === 'monthly' ? '₦2,500' : '₦25k'}
                </p>
                <p style={{ fontSize: 10, color: 'var(--st)', marginTop: 4 }}>
                  {p === 'monthly' ? 'per month' : 'per year'}
                </p>
                {p === 'annual' && (
                  <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--tc)', marginTop: 4 }}>2 months free</p>
                )}
              </motion.button>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onUpgrade}
            disabled={loading || done}
            style={{
              width: '100%',
              background: done ? 'var(--green)' : plan === 'monthly' ? 'var(--tc)' : 'var(--bl)',
              color: 'white', fontFamily: 'Outfit, sans-serif',
              fontSize: 16, fontWeight: 700,
              border: 'none', borderRadius: 16, padding: '18px',
              cursor: loading || done ? 'default' : 'pointer',
              boxShadow: done
                ? '0 4px 18px rgba(45,122,79,.28)'
                : plan === 'monthly' ? '0 4px 20px rgba(196,87,42,.30)' : '0 4px 20px rgba(61,122,181,.28)',
              letterSpacing: '-0.2px', opacity: loading ? 0.75 : 1,
              transition: 'background 0.25s, box-shadow 0.25s',
            }}
          >
            {done ? '✓ Welcome to Pro' : loading ? 'Processing...' : plan === 'monthly' ? 'Start Pro \u2014 ₦2,500/month' : 'Save with annual \u2014 ₦25,000/year'}
          </motion.button>

          <p style={{ fontSize: 13, color: 'var(--bl)', fontWeight: 600, textAlign: 'center', marginTop: 16, cursor: 'pointer' }}>
            Student? Pay ₦1,250/month →
          </p>
        </motion.div>
      </div>
    </div>
  )
}
