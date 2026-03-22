'use client'
import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { calculateProgress, ONBOARDING_CATEGORIES } from '@/lib/onboarding/progress'
import { createClient } from '@/utils/supabase/client'

export function PartialOnboardingBanner() {
  const router = useRouter()
  const params = useSearchParams()
  const isPartialOnboarding = params.get('onboarding_partial') === 'true'
  
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [onboardProgress, setOnboardProgress] = useState(0)
  
  const supabase = createClient()

  useEffect(() => {
    if (isPartialOnboarding && !bannerDismissed) {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          supabase.from('users').select('onboarding_progress').eq('id', data.user.id).single()
            .then(({ data: userRow, error }) => {
              if (!error && userRow?.onboarding_progress) {
                 const savedKeys = userRow.onboarding_progress as string[]
                 const cats = ONBOARDING_CATEGORIES.map(c => ({...c, filled: savedKeys.includes(c.key)}))
                 setOnboardProgress(calculateProgress(cats))
              }
            })
        }
      })
    }
  }, [isPartialOnboarding, bannerDismissed, supabase])

  if (!isPartialOnboarding || bannerDismissed) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        margin: '0 0 10px',
        background: 'var(--tc-l)',
        border: '1px solid var(--tc-m)',
        borderRadius: 16,
        padding: '14px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}
    >
      <div>
        <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--tc)', marginBottom: 3 }}>
          Onboarding {onboardProgress}% complete
        </p>
        <p style={{ fontSize: 11, color: 'var(--mid)', lineHeight: 1.5 }}>
          I&apos;m still missing a few things about you. I&apos;ll ask as we go — or finish it now.
        </p>
        <span
          onClick={() => router.push('/onboarding')}
          style={{
            fontSize: 11, fontWeight: 700,
            color: 'var(--tc)', cursor: 'pointer',
            marginTop: 6, display: 'inline-block',
          }}
        >
          Finish onboarding →
        </span>
      </div>
      <button
        onClick={() => setBannerDismissed(true)}
        style={{
          fontSize: 16, color: 'var(--st)',
          background: 'none', border: 'none',
          cursor: 'pointer', lineHeight: 1,
          padding: '0 0 0 8px',
        }}
      >
        ×
      </button>
    </motion.div>
  )
}
