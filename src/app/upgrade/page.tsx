'use client'
import { motion } from 'framer-motion'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { useRouter } from 'next/navigation'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect, useRef } from 'react'

export default function UpgradePage() {
  const router = useRouter()
  const [user, setUser] = useState<{ id: string; email?: string | null } | null>(null)
  const supabase = createClient()
  const authRef = useRef(supabase.auth)

  useEffect(() => {
    authRef.current.getUser().then(({ data }) => setUser(data.user ? { id: data.user.id, email: data.user.email } : null))
  }, [])

  const handleUpgrade = async () => {
    if (!user) return alert('Please wait, loading user profile...')

    // @ts-expect-error -- no type declarations for @paystack/inline-js
    const PaystackPop = (await import('@paystack/inline-js')).default
    const paystack = new PaystackPop()
    paystack.newTransaction({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
      email: user.email!,
      amount: 9000 * 100, // PRD says ₦9,000 per month
      metadata: { user_id: user.id },
      onSuccess: () => {
        alert('Welcome to Pro! Your SabiOS memory is now infinite.')
        router.push('/chat')
      },
      onCancel: () => {
        console.log('User cancelled Paystack window')
      }
    })
  }

  return (
    <PhoneFrame>
      <div style={{ padding: '40px 24px', display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
        
        <button 
          onClick={() => router.back()}
          style={{ 
            background: 'var(--sf)', border: '1px solid var(--bd)', borderRadius: 20,
            width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', marginBottom: 30 
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ch)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>

        <motion.h1 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: 36, fontWeight: 900, color: 'var(--ch)', letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: 12 }}
        >
          Level up<br/>your system.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          style={{ fontSize: 16, color: 'var(--mid)', lineHeight: 1.6, marginBottom: 40 }}
        >
          You&apos;ve hit the limits of the free tier. Upgrade to Pro to unlock unlimited memory depth and persistent habits.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ 
            background: 'var(--ch)', color: 'white', borderRadius: 24, 
            padding: '30px 24px', position: 'relative', overflow: 'hidden'
          }}
        >
          <div style={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, background: 'var(--tc)', borderRadius: '50%', filter: 'blur(40px)', opacity: 0.4 }} />
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 24 }}>
            <span style={{ fontSize: 44, fontWeight: 900, letterSpacing: '-2px' }}>₦9,000</span>
            <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>/ month</span>
          </div>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {['Unlimited relationship tracking', 'Infinite memory lookup (vs 30 days)', 'Unlimited active habits', 'Advanced weekly analytics'].map(f => (
              <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, fontWeight: 500 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--tc)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                {f}
              </li>
            ))}
          </ul>

          <motion.button 
            whileTap={{ scale: 0.96 }}
            onClick={handleUpgrade}
            style={{ 
              width: '100%', background: 'var(--sf)', color: 'var(--ch)', border: 'none',
              borderRadius: 14, padding: '16px', fontSize: 16, fontWeight: 800, fontFamily: 'Outfit',
              cursor: 'pointer'
            }}
          >
            Upgrade via Paystack
          </motion.button>
        </motion.div>

      </div>
    </PhoneFrame>
  )
}
