'use client'
import { motion } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'
import Image from 'next/image'

export default function LoginPage() {
  const supabase = createClient()

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        scopes: 'email profile https://www.googleapis.com/auth/calendar.readonly',
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    })
  }

  return (
    <div style={{
      width: '100vw', height: '100dvh',
      background: 'var(--ww)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '0 32px',
      fontFamily: 'Outfit, sans-serif',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient light blobs */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        background: `
          radial-gradient(ellipse 90% 60% at 15% 10%, rgba(196,87,42,.08) 0%, transparent 60%),
          radial-gradient(ellipse 70% 80% at 85% 90%, rgba(61,122,181,.07) 0%, transparent 60%)
        `,
      }} />

      {/* Decorative tile in corner */}
      <motion.div
        initial={{ opacity: 0, rotate: -6, scale: 0.85 }}
        animate={{ opacity: 0.09, rotate: 0, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
        style={{ position: 'fixed', top: 48, right: 40 }}
      >
        <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
          <rect x="0"  y="0"  width="48" height="48" rx="11" fill="#C4572A"/>
          <rect x="62" y="0"  width="48" height="48" rx="11" fill="#3D7AB5"/>
          <rect x="0"  y="62" width="48" height="48" rx="11" fill="#C8BDB0"/>
          <rect x="62" y="62" width="48" height="48" rx="11" fill="#C4572A" opacity="0.4"/>
        </svg>
      </motion.div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        style={{
          maxWidth: 340, width: '100%',
          textAlign: 'center', position: 'relative',
        }}
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 280, damping: 22 }}
          style={{ margin: '0 auto 24px', display: 'flex', justifyContent: 'center' }}
        >
          <Image src="/icon.svg" width={80} height={80} alt="SabiOS Icon" style={{ borderRadius: 22, boxShadow: '0 4px 20px rgba(26,22,16,.10)' }} />
        </motion.div>

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          style={{ margin: '0 0 8px', display: 'flex', justifyContent: 'center' }}
        >
          <Image src="/wordmark.svg" width={116} height={40} alt="SabiOS" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.24 }}
          style={{
            fontSize: 15, color: 'var(--mid)',
            lineHeight: 1.6, marginBottom: 44,
          }}
        >
          Your personal chief of staff.
        </motion.p>

        {/* Sign-in button */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileTap={{ scale: 0.97 }}
          onClick={signIn}
          style={{
            width: '100%',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 13,
            padding: '17px 24px',
            background: 'var(--ch)',
            color: 'white',
            border: 'none', borderRadius: 16,
            fontSize: 15, fontWeight: 700,
            fontFamily: 'Outfit, sans-serif',
            cursor: 'pointer',
            boxShadow: '0 4px 24px rgba(26,22,16,.22)',
            marginBottom: 20,
          }}
        >
          {/* Google G logo */}
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.38 }}
          style={{ fontSize: 11, color: 'var(--st)', lineHeight: 1.65 }}
        >
          By continuing you agree to our{' '}
          <span style={{ color: 'var(--tc)', fontWeight: 600, cursor: 'pointer' }}>
            Privacy Policy
          </span>
          .<br/>We store only what you tell us.
        </motion.p>
      </motion.div>
    </div>
  )
}
