'use client'
import { useState, useRef, useEffect } from 'react'
import { useChat, type UIMessage } from '@ai-sdk/react'
import { TextStreamChatTransport } from 'ai'
import { createClient } from '@/utils/supabase/client'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { StatusBar } from '@/components/layout/StatusBar'
import { InputBar } from '@/components/layout/InputBar'
import { SabiBubble } from '@/components/chat/SabiBubble'
import { UserBubble } from '@/components/chat/UserBubble'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { ModalSheet } from '@/components/modals/ModalSheet'
import { DaySummary } from '@/components/cards/DaySummary'
import { useRouter } from 'next/navigation'

/** Extract plain text from a UIMessage's parts array */
function getMessageText(m: UIMessage): string {
  return m.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map(p => p.text)
    .join('')
}

export default function WrapPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()
  const authRef = useRef(supabase.auth)
  const router = useRouter()
  const [user, setUser] = useState<{ id: string } | null>(null)
  
  const [activeComponent, setActiveComponent] = useState<{ component_type: string; component_data?: Record<string, unknown> } | null>(null)
  const [summaryData, setSummaryData] = useState({ tasksCompleted: 0, tasksCarriedForward: 0, streak: 0 })
  const [isWiping, setIsWiping] = useState(false)

  useEffect(() => {
    authRef.current.getUser().then(({ data }) => setUser(data?.user ? { id: data.user.id } : null))
    fetch('/api/telemetry/wrap').then(res => res.json()).then(setSummaryData)
  }, [])

  const { messages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ api: '/api/chat', body: { mode: 'evening_wrap', conversationId: 'today-conversation' } }),
    messages: [{ id: 'wrap-start', role: 'assistant', parts: [{ type: 'text', text: "How did today actually go — talk to me." }] }],
    onFinish: async ({ message, messages: allMessages }) => {
      if (!user) return
      const lastUser = allMessages.filter((m: UIMessage) => m.role === 'user').pop()
      const lastUserText = lastUser ? getMessageText(lastUser) : ''
      const text = getMessageText(message)

      try {
        const res = await fetch('/api/component', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: lastUserText, sabiResponse: text, extraction: {}, userId: user.id })
        })
        const data = await res.json()

        if (data?.component?.render_component && data.component.component_type === 'day_summary') {
          setActiveComponent(data.component)
        }
      } catch (err) { console.error(err) }
    }
  })

  const isStreaming = status === 'streaming' || status === 'submitted'

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isStreaming])

  const handleCompleteWrap = async () => {
    setActiveComponent(null)
    
    setTimeout(async () => {
      setIsWiping(true)
      
      if (user) {
        await supabase.rpc('update_streak', { p_user_id: user.id })
        await supabase.from('conversations').update({ wrap_completed: true }).eq('user_id', user.id).eq('date', new Date().toISOString().split('T')[0])
      }

      setTimeout(() => {
        router.push('/chat')
      }, 800)
    }, 3000)
  }

  return (
    <PhoneFrame>
      <div style={{ 
        display: 'flex', flexDirection: 'column', height: '100dvh',
        background: 'rgba(23,17,8,1)',
        transition: 'opacity 0.8s ease',
        opacity: isWiping ? 0 : 1
      }}>
        <div style={{ position: 'absolute', top: 60, right: 20 }}>
          <span style={{ background: 'var(--mu)', color: 'black', padding: '4px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700, fontFamily: 'Outfit' }}>
            Evening Wrap
          </span>
        </div>

        <StatusBar />
        
        <div ref={scrollRef} style={{ flex: 1, padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 60 }}>
          {messages.map((m: UIMessage) => {
            const text = getMessageText(m)
            return m.role === 'user' 
              ? <UserBubble key={m.id} text={text} />
              : <SabiBubble key={m.id} text={text} />
          })}
          {isStreaming && <TypingIndicator />}
        </div>

        <InputBar onSend={(text: string) => sendMessage({ text })} disabled={isStreaming || !!activeComponent || isWiping} />
        
        <ModalSheet open={!!activeComponent}>
          {activeComponent?.component_type === 'day_summary' && (
             <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
               <DaySummary 
                 dayLabel={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                 items={[
                   ...Array(summaryData.tasksCompleted).fill(null).map((_: unknown, i: number) => ({ text: `Task ${i + 1} completed`, type: 'done' as const })),
                   ...Array(summaryData.tasksCarriedForward).fill(null).map((_: unknown, i: number) => ({ text: `Task ${i + 1} carried forward`, type: 'carried' as const })),
                 ]}
                 streakCount={summaryData.streak}
               />
               <button 
                 onClick={handleCompleteWrap}
                 style={{ 
                   width: '100%', background: 'var(--sf)', color: 'var(--ch)', border: 'none',
                   borderRadius: 14, padding: '16px', fontSize: 16, fontWeight: 800, fontFamily: 'Outfit',
                   cursor: 'pointer'
                 }}
               >
                 Close out today
               </button>
             </div>
          )}
        </ModalSheet>
      </div>
    </PhoneFrame>
  )
}
