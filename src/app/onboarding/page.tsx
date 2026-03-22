'use client'
import { useRef, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChat, type UIMessage } from '@ai-sdk/react'
import { TextStreamChatTransport } from 'ai'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { StatusBar } from '@/components/layout/StatusBar'
import { InputBar } from '@/components/layout/InputBar'
import { SabiBubble } from '@/components/chat/SabiBubble'
import { UserBubble } from '@/components/chat/UserBubble'
import { TypingIndicator } from '@/components/chat/TypingIndicator'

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
  const [progress, setProgress] = useState(15)

  const { messages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ api: '/api/chat', body: { mode: 'onboarding' } }),
    messages: [{ id: '1', role: 'assistant', parts: [{ type: 'text', text: "Hey. I'm SabiOS. What should I call you?" }] }],
    onFinish: async ({ message }) => {
      setProgress(p => Math.min(p + 20, 100))
      
      const text = getMessageText(message).toLowerCase()
      if (text.includes("all set") || text.includes("ready") || text.includes("let's begin")) {
        await fetch('/api/user/init', { method: 'PATCH' })
        setTimeout(() => router.push('/chat'), 1500)
      }
    }
  })

  const isStreaming = status === 'streaming' || status === 'submitted'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isStreaming])

  return (
    <PhoneFrame>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
        <StatusBar showProgress progressValue={progress} />
        
        <div 
          ref={scrollRef} 
          style={{
            flex: 1, padding: '18px 20px', 
            overflowY: 'auto', display: 'flex', 
            flexDirection: 'column', gap: 14
          }}
        >
          {messages.map((m: UIMessage) => {
            const text = getMessageText(m)
            return m.role === 'user' 
              ? <UserBubble key={m.id} text={text} />
              : <SabiBubble key={m.id} text={text} />
          })}
          {isStreaming && <TypingIndicator />}
        </div>

        <InputBar 
          onSend={(text: string) => sendMessage({ text })} 
          disabled={isStreaming} 
        />
      </div>
    </PhoneFrame>
  )
}
