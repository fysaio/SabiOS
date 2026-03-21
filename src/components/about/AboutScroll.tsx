'use client'
import { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface AboutScrollProps {
  children: ReactNode
}

export function AboutScroll({ children }: AboutScrollProps) {
  return (
    <div style={{ flex: 1, padding: '40px 24px', overflowY: 'auto' }}>
      <motion.h1
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ fontSize: 32, fontWeight: 900, color: 'var(--ch)', letterSpacing: '-1px', marginBottom: 8 }}
      >
        What I Know <br />About You
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ fontSize: 15, color: 'var(--mid)', lineHeight: 1.6, marginBottom: 32 }}
      >
        This is your live memory package. Everything I use to give you context comes from here.
        If something is wrong, just tell me in the chat.
      </motion.p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {children}
      </div>
    </div>
  )
}
