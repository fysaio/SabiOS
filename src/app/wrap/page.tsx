'use client'
export const dynamic = 'force-dynamic'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { SabiBubble } from '@/components/chat/SabiBubble'
import { UserBubble } from '@/components/chat/UserBubble'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { InputBar } from '@/components/layout/InputBar'
import { DaySummary } from '@/components/cards/DaySummary'

interface Msg { id: string; role: 'sabi' | 'user'; text: string }

export default function WrapPage() {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [msgs, setMsgs] = useState<Msg[]>([{
    id: '0', role: 'sabi',
    text: 'You pushed through a lot today. How did it actually go \u2014 talk to me.',
  }])
  const [typing, setTyping] = useState(false)
  const [summaryData, setSummaryData] = useState<{
    dayLabel: string
    items: Array<{ text: string; type: 'done' | 'moved' | 'carried' }>
    streakCount: number
  } | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [closing, setClosing] = useState(false)
  const [exchangeCount, setExchangeCount] = useState(0)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing, showSummary])

  const addMsg = useCallback((role: 'sabi' | 'user', text: string) => {
    setMsgs(prev => [...prev, { id: Date.now().toString(), role, text }])
  }, [])

  const send = async (text: string) => {
    addMsg('user', text)
    setTyping(true)
    const newCount = exchangeCount + 1
    setExchangeCount(newCount)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, mode: 'evening_wrap' }),
      })
      const data = await res.json()
      setTyping(false)
      addMsg('sabi', data.response ?? data.message ?? 'Got it.')

      if (newCount >= 2 && !showSummary) {
        const sumRes = await fetch('/api/wrap/summary')
        const sum = await sumRes.json()
        setSummaryData(sum)
        setTimeout(() => setShowSummary(true), 600)
      }
    } catch {
      setTyping(false)
      addMsg('sabi', 'Got it. Anything else before we close the day?')
    }
  }

  const closeDay = async () => {
    setClosing(true)
    await fetch('/api/wrap/complete', { method: 'POST' })
    setTimeout(() => router.push('/chat'), 1800)
  }

  return (
    <div data-page="wrap" style={{
      width: '100%', height: '100dvh', minHeight: '100dvh', background: '#FDF8F2',
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column',
      fontFamily: 'Outfit, sans-serif', overflowY: 'auto',
    }}>
      {/* Warm top glow */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 100,
        background: 'linear-gradient(180deg, rgba(196,87,42,.07) 0%, transparent 100%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      {/* Header */}
      <div style={{
        position: 'relative', zIndex: 2, flexShrink: 0,
        padding: '14px 20px 8px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '-0.5px' }}>
          <span style={{ color: 'var(--tc)' }}>Sabi</span>
          <span style={{ color: 'var(--bl)' }}>OS</span>
        </span>
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: '1.5px',
          textTransform: 'uppercase', color: 'var(--tc)',
          background: 'var(--tc-l)', padding: '4px 10px', borderRadius: 20,
        }}>
          Evening wrap
        </span>
      </div>
      <div style={{ height: 1, background: 'var(--bd)', flexShrink: 0 }} />

      {/* Messages */}
      <div ref={scrollRef} style={{
        flex: 1, overflowY: 'auto', overflowX: 'hidden',
        padding: '18px 20px 8px',
        display: 'flex', flexDirection: 'column', gap: 13,
      }}>
        <AnimatePresence initial={false}>
          {msgs.map(m =>
            m.role === 'sabi'
              ? <SabiBubble key={m.id} text={m.text} />
              : <UserBubble key={m.id} text={m.text} />
          )}
          {typing && <TypingIndicator key="typing" />}
        </AnimatePresence>

        <AnimatePresence>
          {showSummary && summaryData && (
            <motion.div key="summary" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div style={{ marginBottom: 10 }}>
                <SabiBubble text="Good day. You moved well. Here is how it went." delay={0.1} />
              </div>

              <DaySummary
                dayLabel={summaryData.dayLabel}
                items={summaryData.items}
                streakCount={summaryData.streakCount}
                delay={0.3}
              />

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} style={{ marginTop: 12, marginBottom: 4 }}>
                <SabiBubble text="That&apos;s the day. See you tomorrow. 🌤" />
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
                whileTap={{ scale: 0.97 }}
                onClick={closeDay}
                style={{
                  width: '100%', marginTop: 14,
                  background: closing ? 'var(--green)' : 'var(--tc)',
                  color: 'white', fontFamily: 'Outfit, sans-serif',
                  fontSize: 15, fontWeight: 700,
                  border: 'none', borderRadius: 16,
                  padding: '16px', cursor: 'pointer',
                  boxShadow: closing ? '0 4px 16px rgba(45,122,79,.25)' : '0 4px 16px rgba(196,87,42,.25)',
                  transition: 'background 0.3s, box-shadow 0.3s',
                }}
              >
                {closing ? 'Good night ✓' : 'Close the day →'}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <InputBar
        placeholder="Just talk..."
        onSend={send}
        background="#FDF8F2"
        disabled={showSummary || closing}
      />
    </div>
  )
}
