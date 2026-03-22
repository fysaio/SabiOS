'use client'
export const dynamic = 'force-dynamic'
import { useState, useRef, useEffect } from 'react'
import { useUserStore } from '@/stores/userStore'
import { useChat, type UIMessage } from '@ai-sdk/react'
import { TextStreamChatTransport } from 'ai'
import { createClient } from '@/utils/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { StatusBar } from '@/components/layout/StatusBar'
import { TabBar } from '@/components/layout/TabBar'
import { InputBar } from '@/components/layout/InputBar'
import { SabiBubble } from '@/components/chat/SabiBubble'
import { UserBubble } from '@/components/chat/UserBubble'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { useChatStore } from '@/stores/chatStore'
import { Suspense } from 'react'

// UI Modals / Cards
import { TaskCard } from '@/components/cards/TaskCard'
import { PeoplePing } from '@/components/cards/PeoplePing'
import { BrainDump } from '@/components/cards/BrainDump'
import { ReminderCard } from '@/components/cards/ReminderCard'
import { UpgradeCard } from '@/components/cards/UpgradeCard'
import { PartialOnboardingBanner } from '@/components/chat/PartialOnboardingBanner'
import { ModalSheet } from '@/components/modals/ModalSheet'
import { SingleChoice } from '@/components/modals/SingleChoice'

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

function ChatContent() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  
  type ComponentData = { title?: string; subtitle?: string; action_label?: string; options?: string[]; duration_minutes?: number; task_text?: string; task_urgency?: string; suggested_time?: string; person_name?: string; upgrade_feature?: string; current_usage?: string; [key: string]: unknown }
  const [activeComponent, setActiveComponent] = useState<{ component_type: string; component_data?: ComponentData } | null>(null)
  const [componentsHistory, setComponentsHistory] = useState<Record<string, { component_type: string; component_data?: ComponentData }>>({})

  // Store the concurrent fetch promise during the stream
  const pendingComponentPromise = useRef<Promise<{ 
    component?: { 
      render_component?: boolean; 
      component_type?: string; 
      component_data?: { title?: string; subtitle?: string; action_label?: string; options?: string[]; duration_minutes?: number; task_text?: string; };
    } 
  }> | null>(null)

  const { messages: storeMessages, setMessages: setStoreMessages } = useChatStore()
  const [isReady, setIsReady] = useState(false)
  const searchParams = useSearchParams()

  // Briefing step counter
  const [briefingStep, setBriefingStep] = useState(0)
  const briefingTotal = 3
  const chatMode = storeMessages.length === 0 ? 'morning_briefing' : 'freeform'
  const [showWrapBanner, setShowWrapBanner] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data?.user ? { id: data.user.id, email: data.user.email ?? undefined } : null))
  }, [])

  const { messages, setMessages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ 
      api: '/api/chat', 
      body: { 
        mode: chatMode, 
        conversationId: 'today-conversation' 
      } 
    }),
    onFinish: async ({ message, messages: allMessages }) => {
      const text = getMessageText(message)
      console.log('1. [Stream Finished]:', text)
      
      if (!user) return

      const lastUser = allMessages.filter((m: UIMessage) => m.role === 'user').pop()
      const lastUserText = lastUser ? getMessageText(lastUser) : ''

      try {
        console.log('2. [Running Hallucination Check]...')
        const valRes = await fetch('/api/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            response: text,
            conversationHistory: allMessages.map((m: UIMessage) => ({ role: m.role, content: getMessageText(m) }))
          })
        })
        const validation = await valRes.json()
        if (!validation.valid) {
          console.warn('⚠️ [HALLUCINATION FLAGS]:', validation.flags)
        } else {
          console.log('2. [Validation Passed] ✓')
        }

        let componentRendered = false

        // Phase 1: Await the concurrent pre-fetch that fired on send
        if (pendingComponentPromise.current) {
          console.log('3. [Awaiting Concurrent Component Engine]...')
          const data = await pendingComponentPromise.current
          pendingComponentPromise.current = null
          console.log('4. [Component Engine Result]:', data)

          if (data?.component?.render_component && data.component.component_type) {
            console.log(`5. [Rendering Widget]: ${data.component.component_type}`)
            const componentPayload = data.component as ComponentPayload
            handleComponentDecision(componentPayload, message.id)
            componentRendered = true
          }
        }

        // Phase 2: Fallback — if no component rendered, re-evaluate with AI response included
        if (!componentRendered) {
          console.log('5. [No Widget from pre-fetch — running fallback with AI response]...')
          try {
            const fallbackRes = await fetch('/api/component', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: lastUserText,
                userId: user.id,
                sabiResponse: text
              })
            })
            const fallbackData = await fallbackRes.json()
            console.log('6. [Fallback Component Result]:', fallbackData)

            if (fallbackData?.component?.render_component && fallbackData.component.component_type) {
              console.log(`7. [Rendering Fallback Widget]: ${fallbackData.component.component_type}`)
              const componentPayload = fallbackData.component as ComponentPayload
              handleComponentDecision(componentPayload, message.id)
            } else {
              console.log('7. [No Widget Required]')
            }
          } catch (fallbackErr) {
            console.error('Fallback Component Engine Failed:', fallbackErr)
          }
        }
      } catch (err) {
        console.error("Component or Validation Error:", err)
      }
    }
  })

  // Handle return from focus session
  const sessionHandled = useRef(false)
  useEffect(() => {
    if (sessionHandled.current) return
    const session = searchParams.get('session')
    const sessionTask = searchParams.get('task')
    const answer = searchParams.get('answer')
    const duration = searchParams.get('duration') ?? '25'

    if (session === 'complete' && sessionTask) {
      sessionHandled.current = true
      const outcomeMsg = answer
        ? `I just finished a ${duration}-minute focus block on "${sessionTask}". Result: ${answer}`
        : `I just finished a ${duration}-minute focus block on "${sessionTask}".`
      setTimeout(() => sendMessage({ text: outcomeMsg }), 500)
      window.history.replaceState({}, '', '/chat')
    }
  }, [searchParams, sendMessage])

  const isStreaming = status === 'streaming' || status === 'submitted'

  // Load from store or DB on mount
  useEffect(() => {
    if (storeMessages.length > 0) {
      setMessages(storeMessages)
      setIsReady(true)
      return
    }
    
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data }) => {
      if (data?.user) {
        try {
          const res = await fetch('/api/chat/history')
          if (res.ok) {
            const json = await res.json()
            if (json.messages?.length > 0) {
              const history = json.messages.map((m: { id: string; role: 'user' | 'assistant'; content: string }) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                parts: [{ type: 'text', text: m.content }]
              }))
              setMessages(history)
              setStoreMessages(history)
            }
          }
          
          // Check evening wrap status
          const hour = new Date().getHours()
          if (hour >= 20 && !sessionStorage.getItem('wrap_banner_dismissed')) {
            const { data: conv } = await supabase.from('conversations').select('wrap_completed').eq('user_id', data.user.id).eq('date_label', 'today-conversation').single()
            if (conv && !conv.wrap_completed) {
              setShowWrapBanner(true)
            }
          }
        } catch (e) {
          console.error(e)
        }
      }
      setIsReady(true)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync to store on every message update
  useEffect(() => {
    if (isReady && messages.length > 0) {
      setStoreMessages(messages)
    }
  }, [messages, isReady, setStoreMessages])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isStreaming, activeComponent])

  const handleComponentResponse = (responseString: string) => {
    setActiveComponent(null)
    if (responseString) {
      console.log(`6. [User Handled Widget]: "${responseString}"`)
      sendMessage({ text: responseString })
    }
  }

  type ComponentPayload = { component_type: string; component_data?: ComponentData }

  /** Handle a component decision — auto-navigate for focus_block with known duration */
  const handleComponentDecision = (payload: ComponentPayload, messageId: string) => {
    switch (payload.component_type) {
      case 'focus_block': {
        if (payload.component_data?.duration_minutes) {
          console.log(`[Auto-navigating to Focus]: ${payload.component_data.duration_minutes} min`)
          router.push(`/focus?duration=${payload.component_data.duration_minutes}&task=${encodeURIComponent(payload.component_data?.task_text ?? 'Focus session')}`)
          return
        }
        setActiveComponent(payload)
        setComponentsHistory(prev => ({ ...prev, [messageId]: payload }))
        break
      }
      case 'people_ping':
      case 'task_drop':
      case 'reminder_confirm':
      case 'upgrade_card': {
        if (useUserStore.getState().isPro) return
        const dismissedUntil = localStorage.getItem('upgrade_dismissed_until')
        if (dismissedUntil && Date.now() < parseInt(dismissedUntil)) return

        // Render inline, not as modal
        setComponentsHistory(prev => ({ ...prev, [messageId]: payload }))
        break
      }
      case 'day_summary': {
        router.push('/wrap')
        break
      }
      case 'brain_dump':
      case 'choice_card':
      default: {
        setActiveComponent(payload)
        setComponentsHistory(prev => ({ ...prev, [messageId]: payload }))
        // Increment briefing step for choice cards in morning briefing
        if (payload.component_type === 'choice_card' && chatMode === 'morning_briefing') {
          setBriefingStep(s => s + 1)
        }
        break
      }
    }
  }

  const isModalComponent = (type: string) => ['choice_card', 'focus_block', 'upgrade_card', 'brain_dump'].includes(type)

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
        overflowY: 'hidden',
      }}>
        <StatusBar />
        
        <div ref={scrollRef} style={{ flex: 1, padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {showWrapBanner && messages.filter(m => m.role === 'user').length >= 3 && (
            <div style={{
              background: 'var(--tc-l)', border: '1px solid var(--tc-m)', borderRadius: 12,
              padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 8
            }}>
              <span onClick={() => router.push('/wrap')} style={{ fontSize: 13, fontWeight: 700, color: 'var(--tc)', cursor: 'pointer' }}>
                Ready to close the day? →
              </span>
              <button 
                onClick={() => {
                  setShowWrapBanner(false)
                  sessionStorage.setItem('wrap_banner_dismissed', '1')
                }}
                style={{ background: 'none', border: 'none', color: 'var(--tc)', fontSize: 16, cursor: 'pointer', padding: '0 4px' }}
              >
                ×
              </button>
            </div>
          )}

          <Suspense fallback={null}>
            <PartialOnboardingBanner />
          </Suspense>

          {messages.length === 0 && (
            <div style={{ opacity: 0.5, textAlign: 'center', marginTop: 40, fontFamily: 'Outfit' }}>
              Say something to SabiOS to start your day.
            </div>
          )}

          {messages.map((m: UIMessage) => {
            const text = getMessageText(m)
            if (m.role === 'user') return <UserBubble key={m.id} text={text} />
            
            const historyWidget = componentsHistory[m.id]
            
            return (
              <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {text && <SabiBubble text={text} />}
                
                {historyWidget && historyWidget.component_type === 'task_drop' && (
                  <TaskCard 
                    taskText={historyWidget.component_data?.task_text || historyWidget.component_data?.title || 'Action Item'}
                    urgency={historyWidget.component_data?.task_urgency || 'medium'}
                    onAdd={() => handleComponentResponse(`Added: ${historyWidget.component_data?.task_text || historyWidget.component_data?.title}`)}
                    onIgnore={() => handleComponentResponse('')}
                    delay={0.1}
                  />
                )}
                {historyWidget && historyWidget.component_type === 'reminder_confirm' && (
                  <ReminderCard 
                    action={historyWidget.component_data?.task_text || historyWidget.component_data?.title || 'Reminder'}
                    suggestedTime={historyWidget.component_data?.suggested_time || 'Later'}
                    personName={historyWidget.component_data?.person_name}
                    onConfirm={(t: string) => handleComponentResponse(`Set reminder for ${t}`)}
                    onDismiss={() => handleComponentResponse('')}
                    delay={0.1}
                  />
                )}
                {historyWidget && historyWidget.component_type === 'upgrade_card' && (() => {
                  if (typeof window !== 'undefined') {
                    const hiddenUntil = localStorage.getItem('upgrade_dismissed_until')
                    if (hiddenUntil && parseInt(hiddenUntil, 10) > Date.now()) return null
                  }
                  return (
                    <UpgradeCard 
                      featureHit={historyWidget.component_data?.upgrade_feature || 'use a Pro feature'}
                      currentUsage={historyWidget.component_data?.current_usage || 'Limit reached'}
                      onDismiss={() => handleComponentResponse('')}
                      delay={0.1}
                    />
                  )
                })()}
                {historyWidget && historyWidget.component_type === 'people_ping' && (
                  <PeoplePing
                    name={historyWidget.component_data?.title || 'Someone'}
                    relationship={historyWidget.component_data?.subtitle || ''}
                    context={historyWidget.component_data?.task_text || ''}
                    actionLabel={historyWidget.component_data?.action_label || 'Message them now'}
                    onAction={() => handleComponentResponse(`I'll reach out to ${historyWidget.component_data?.title || 'them'} now`)}
                    delay={0.1}
                  />
                )}
              </div>
            )
          })}
          {isStreaming && <TypingIndicator />}
        </div>

        {/* Dynamic Modals */}
        <ModalSheet
          open={!!(activeComponent && isModalComponent(activeComponent.component_type))}
          counter={chatMode === 'morning_briefing' && activeComponent?.component_type === 'choice_card' ? `${briefingStep} of ${briefingTotal}` : undefined}
        >
          {activeComponent?.component_type === 'choice_card' && (
            <SingleChoice 
              title={activeComponent.component_data?.title || 'Decision'}
              options={activeComponent.component_data?.options || ['Yes', 'No']}
              onSelect={handleComponentResponse}
            />
          )}
          {activeComponent?.component_type === 'focus_block' && (
            <SingleChoice 
              title="How long do you need?"
              options={['25 Minutes', '45 Minutes', '60 Minutes', '90 Minutes', 'Cancel']}
              onSelect={(opt: string) => {
                if (opt === 'Cancel') handleComponentResponse("Nevermind, I won't focus right now.")
                else {
                  const mins = parseInt(opt)
                  window.location.href = `/focus?task=${encodeURIComponent(activeComponent.component_data?.task_text || 'Focus session')}&duration=${mins}`
                }
              }}
            />
          )}
          {activeComponent?.component_type === 'brain_dump' && (
            <BrainDump onSubmit={(text) => {
              setActiveComponent(null)
              setTimeout(() => sendMessage({ text }), 350)
            }} />
          )}
        </ModalSheet>

        <InputBar onSend={(text: string) => {
          console.log(`0. [User Types]: ${text}`)
          
          if (user?.id) {
            console.log('0.5. [Firing Concurrent Component Engine]...')
            pendingComponentPromise.current = fetch('/api/component', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: text,
                userId: user.id
              })
            }).then(res => res.json()).catch(err => {
              console.error("Concurrent Component Engine Failed:", err)
              return null
            })
          }

          sendMessage({ text })
        }} disabled={isStreaming || !!activeComponent} />
        <TabBar />
      </div>
    </PhoneFrame>
  )
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatContent />
    </Suspense>
  )
}
