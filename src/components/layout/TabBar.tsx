'use client'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const TABS = [
  { label: 'Chat',     href: '/chat'  },
  { label: 'About You', href: '/about' },
]

export function TabBar() {
  const router   = useRouter()
  const pathname = usePathname()

  return (
    <div style={{
      display: 'flex',
      borderBottom: '1px solid var(--bd)',
      flexShrink: 0,
      position: 'relative',
      background: 'var(--ww)',
    }}>
      {TABS.map(tab => {
        const active = pathname.startsWith(tab.href)
        return (
          <button
            key={tab.href}
            onClick={() => router.push(tab.href)}
            style={{
              flex: 1,
              padding: '11px 0 10px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
              fontFamily: 'Outfit, sans-serif',
              color: active ? 'var(--tc)' : 'var(--st)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'color 0.2s',
            }}
          >
            {tab.label}
            {active && (
              <motion.div
                layoutId="tab-indicator"
                style={{
                  position: 'absolute',
                  bottom: -1,
                  left: '20%',
                  right: '20%',
                  height: 2,
                  background: 'var(--tc)',
                  borderRadius: 2,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
