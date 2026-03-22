'use client'
export const dynamic = 'force-dynamic'
import { useRef, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChat, type UIMessage } from '@ai-sdk/react'
import { TextStreamChatTransport } from 'ai'
import { motion } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { StatusBar } from '@/components/layout/StatusBar'
import { InputBar } from '@/components/layout/InputBar'
import { SabiBubble } from '@/components/chat/SabiBubble'
import { UserBubble } from '@/components/chat/UserBubble'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { ONBOARDING_CATEGORIES, calculateProgress, getMissingCategories } from '@/lib/onboarding/progress'
import { getUnlockMessage } from '@/lib/onboarding/copy'

/** Extract plain text from a UIMessage */
function getMessageText(m: UIMessage): string {
  if (m.parts && m.parts.length > 0) {
    return m.parts
      .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map(p => p.text)
      .join('')
  }
  return ('content' in m ? (m as { content?: string }).content : '') || ''
}

export default function OnboardingPage() {
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)
  
  const [categories, setCategories] = useState(ONBOARDING_CATEGORIES)
  const [unlocked, setUnlocked] = useState(false)
  const [showProgressReveal, setShowProgressReveal] = useState(false)
  const progress = calculateProgress(categories)

  // Fetch saved progress on mount
  useEffect(() => {
    const checkResume = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: userRow } = await supabase.from('users').select('onboarding_progress').eq('id', user.id).single()
      if (userRow?.onboarding_progress) {
        const savedKeys = userRow.onboarding_progress as string[]
        if (Array.isArray(savedKeys)) {
          const newCats = categories.map(cat => ({
            ...cat,
            filled: cat.filled || savedKeys.includes(cat.key)
          }))
          setCategories(newCats)
          
          const score = calculateProgress(newCats)
          if (score >= 10 && score < 80) {
            setMessages([{
              id: '0', role: 'assistant',
              parts: [{ type: 'text', text: `Welcome back. We got partway through last time — I know a bit about you but not everything yet. Want to keep going or jump straight in?` }]
            }])
          } else if (score >= 80) {
            setUnlocked(true)
            setShowProgressReveal(true)
          }
        }
      }
    }
    checkResume()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateProgress = async (filledKeys: string[]) => {
    let newCats = categories
    setCategories(prev => {
      newCats = prev.map(cat => ({
        ...cat,
        filled: cat.filled || filledKeys.includes(cat.key)
      }))
      return newCats
    })

    // Save to DB
    await fetch('/api/user/init', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ onboarding_progress: filledKeys }),
    })
  }

  useEffect(() => {
    const originalFetch = window.fetch
    window.fetch = async (input, init) => {
      const res = await originalFetch(input, init)
      if (typeof input === 'string' && input.includes('/api/chat')) {
        const catHeader = res.headers.get('x-onboarding-categories')
        if (catHeader) {
          try {
            const filledCategories = JSON.parse(catHeader) as string[]
            if (Array.isArray(filledCategories) && filledCategories.length > 0) {
              updateProgress(filledCategories)
            }
          } catch (e) {
            console.error("Failed to parse onboarding categories", e)
          }
        }
      }
      return res
    }
    return () => { window.fetch = originalFetch }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // run once on mount

  const { messages, setMessages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ api: '/api/chat', body: { mode: 'onboarding' } }),
    messages: [{ id: '1', role: 'assistant', parts: [{ type: 'text', text: "Hey. I'm SabiOS. What should I call you?" }] }]
  })

  // When progress hits 80, unlock but do not force close
  useEffect(() => {
    if (progress >= 80 && !unlocked) {
      setUnlocked(true)
      setTimeout(() => setShowProgressReveal(true), 1200)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, unlocked]) // excluding categories and append to prevent loops

  const isStreaming = status === 'streaming' || status === 'submitted'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isStreaming, unlocked])

  const jumpToChat = async () => {
    await fetch('/api/user/init', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ onboarding_complete: true }),
    })
    router.push('/chat?onboarding_partial=true')
  }

  const continueOnboarding = () => {
    const missing = getMissingCategories(categories)
    if (missing.length > 0) {
      const next = missing[0]
      setMessages((prev) => [...prev, { 
        id: 'req-' + Date.now(), 
        role: 'assistant', 
        parts: [{ type: 'text', text: `Okay — ${next.question ?? `tell me about ${next.label.toLowerCase()}`}` }]
      }])
    }
  }

  return (
    <PhoneFrame>
      <div style={{
        width: '100%',
        height: '100dvh',
        background: 'var(--ww)',
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Outfit, sans-serif',
      }}>
        <StatusBar showProgress={showProgressReveal} progressValue={progress} />
        
        <div 
          ref={scrollRef} 
          style={{
            flex: 1, padding: '18px 20px', 
            overflowY: 'auto', display: 'flex', 
            flexDirection: 'column', gap: 14,
            paddingBottom: unlocked ? '120px' : '20px'
          }}
        >
          {messages.map((m: UIMessage) => {
            const text = getMessageText(m)
            if (!text) return null
            return m.role === 'user' 
              ? <UserBubble key={m.id} text={text} />
              : <SabiBubble key={m.id} text={text} />
          })}
          {isStreaming && <TypingIndicator />}
        </div>

        {unlocked ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{
              padding: '12px 20px',
              borderTop: '1px solid var(--bd)',
              background: 'var(--sf)',
              flexShrink: 0,
            }}
          >
            {/* Progress summary */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: 10,
                color: 'var(--mid)',
                letterSpacing: '0.5px',
              }}>
                {progress}% complete — {getMissingCategories(categories).length} things left
              </span>
              <span style={{ fontSize: 10, color: 'var(--tc)', fontWeight: 600 }}>
                {getMissingCategories(categories).map(c => c.label).join(' · ')}
              </span>
            </div>

            {/* Two options */}
            <div style={{ display: 'flex', gap: 10 }}>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={continueOnboarding}
                style={{
                  flex: 1,
                  padding: '13px',
                  background: 'var(--ww)',
                  border: '1.5px solid var(--bd)',
                  borderRadius: 14,
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--mid)',
                  fontFamily: 'Outfit, sans-serif',
                  cursor: 'pointer',
                }}
              >
                Keep going
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={jumpToChat}
                style={{
                  flex: 2,
                  padding: '13px',
                  background: 'var(--tc)',
                  border: 'none',
                  borderRadius: 14,
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'white',
                  fontFamily: 'Outfit, sans-serif',
                  cursor: 'pointer',
                  boxShadow: '0 3px 12px rgba(196,87,42,.28)',
                }}
              >
                Jump to my day →
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <InputBar 
            onSend={(text: string) => {
              sendMessage({ text })
              fetch('/api/component', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: [...messages, { role: 'user', parts: [{ type: 'text', text }] }], mode: 'onboarding' })
              }).catch(() => {})
            }} 
            disabled={isStreaming} 
          />
        )}
      </div>
    </PhoneFrame>
  )
}
