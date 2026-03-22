export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { chatStream } from '@/lib/gemini/conversation'
import { getConversationPrompt } from '@/lib/prompts/conversation'
import { buildMemoryPackage } from '@/lib/memory/assembler'
import { getTodayEvents } from '@/lib/calendar/google'
import { persistMessage, getPendingFacts } from '@/lib/supabase/queries'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { messages: rawMessages, conversationId, mode = 'freeform' } = await req.json()
    
    // Normalize incoming messages to ensure 'content' string is present for AI SDK
    const messages = rawMessages.map((m: { role: string; content?: string; parts?: Array<{ type: string; text: string }> }) => {
      let content = m.content;
      if (!content && m.parts) {
        content = m.parts
          .filter((p: { type: string; text: string }) => p.type === 'text')
          .map((p: { type: string; text: string }) => p.text)
          .join('')
      }
      return {
        role: m.role,
        content: content || ''
      }
    })

    const lastUserMessage = messages[messages.length - 1]?.content || ''

    // --- PERSIST user message ---
    persistMessage(user.id, 'user', lastUserMessage).catch(err =>
      console.error('[CHAT] Failed to persist user message:', err)
    )

    const [memory, calendarEvents, pendingFacts] = await Promise.all([
      buildMemoryPackage(user.id),
      getTodayEvents(),
      getPendingFacts(user.id)
    ])

    console.log('\n===================[ CHAT INJECTION TRACE ]===================')
    console.log('[CHAT] Target Generation Mode:', mode)
    console.log('[CHAT] Memory Package Body:\n', JSON.stringify(memory, null, 2))
    console.log('==============================================================\n')

    // 2. Generate the strict System Context Prompt
    const context = getConversationPrompt({
      user_name: memory.user.name,
      memory_package: JSON.stringify(memory),
      working_memory: JSON.stringify(memory.today),
      pending_facts: JSON.stringify(pendingFacts),
      current_datetime: new Date().toISOString(),
      calendar_context: JSON.stringify(calendarEvents),
      mode: mode,
      conversation_history: JSON.stringify(messages.slice(0, -1))
    })

    // 3. Fire Extraction (await strictly for onboarding)
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https'
    const host = req.headers.get('host') || 'localhost:3000'
    const appUrl = `${protocol}://${host}`
    const cookieHeader = req.headers.get('cookie') || ''

    let onboardingCategoriesHeader = null

    if (mode === 'onboarding') {
      console.log('[CHAT] 1. Awaiting extraction for onboarding constraints...')
      try {
        const extRes = await fetch(`${appUrl}/api/extract`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Cookie': cookieHeader },
          body: JSON.stringify({
            message: lastUserMessage,
            userId: user.id,
            conversationId,
            messageId: 'temp-' + Date.now()
          })
        })
        const extData = await extRes.json()
        if (extData.filledCategories && extData.filledCategories.length > 0) {
          onboardingCategoriesHeader = JSON.stringify(extData.filledCategories)
        }
      } catch (err) {
        console.error('[CHAT] Onboarding extraction failed:', err)
      }
    } else {
      console.log('[CHAT] 1. Firing background extraction...')
      fetch(`${appUrl}/api/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookieHeader },
        body: JSON.stringify({
          message: lastUserMessage,
          userId: user.id,
          conversationId,
          messageId: 'temp-' + Date.now()
        })
      }).catch(err => console.error('[CHAT] Background extraction failed:', err))
    }

    // 4. Stream the response and persist the assistant message on completion
    const result = await chatStream(context, messages)

    // We need to intercept the stream to persist the full response
    // Clone the response so we can read it for persistence AND return it
    const [streamForClient, streamForPersistence] = result.body!.tee()

    // Persist the full response in background
    ;(async () => {
      try {
        const reader = streamForPersistence.getReader()
        const decoder = new TextDecoder()
        let fullText = ''
        
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          fullText += decoder.decode(value, { stream: true })
        }
        
        if (fullText.trim()) {
          await persistMessage(user.id, 'assistant', fullText.trim())
          console.log('[CHAT] 2. Persisted assistant message')
        }
      } catch (err) {
        console.error('[CHAT] Failed to persist assistant message:', err)
      }
    })()

    // Return the other branch of the stream to the client
    const responseHeaders = new Headers(result.headers)
    if (onboardingCategoriesHeader) {
      responseHeaders.set('x-onboarding-categories', onboardingCategoriesHeader)
    }

    return new Response(streamForClient, {
      headers: responseHeaders
    })

  } catch (error: unknown) {
    console.error('[CHAT] Streaming error:', error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
