export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'
import { COMPONENT_SYSTEM_PROMPT } from '@/lib/prompts/component'

export async function POST(req: Request) {
  try {
    const { messages, message, sabiResponse } = await req.json()

    // Grab the last user message
    const lastUserMessage = message || (messages && messages.length > 0 ? messages[messages.length - 1]?.content : '') || ''
    
    // Combine context
    const textContext = `USER MESSAGE: ${lastUserMessage}\nSABI RESPONSE: ${sabiResponse || ''}`

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      system: COMPONENT_SYSTEM_PROMPT,
      prompt: textContext,
      schema: z.object({
        render_component: z.boolean(),
        component_type: z.enum([
          'choice_card', 'task_drop', 'reminder_confirm', 
          'focus_block', 'people_ping', 'brain_dump', 
          'day_summary', 'upgrade_card', 'null'
        ]),
        component_data: z.object({
          title: z.string().optional(),
          subtitle: z.string().optional(),
          options: z.array(z.string()).optional(),
          choice_variant: z.string().optional(),
          person_name: z.string().optional(),
          person_context: z.string().optional(),
          suggested_time: z.string().optional(),
          task_text: z.string().optional(),
          task_urgency: z.string().optional(),
          duration_minutes: z.number().optional(),
          action_label: z.string().optional(),
          upgrade_feature: z.string().optional(),
          current_usage: z.string().optional(),
        }).optional(),
        confidence_check_passed: z.boolean(),
        reason: z.string(),
      }),
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let finalComponent = object as any
    // Block 1 — Clean contaminated options
    if (finalComponent?.render_component && finalComponent?.component_data?.options) {
      const options = finalComponent.component_data.options as string[]
      const contaminated = options.some((opt: string) =>
        opt.length > 60 ||
        opt.endsWith('?') ||
        (sabiResponse && sabiResponse.includes(opt))
      )

      if (contaminated || options.length === 0) {
        const lastSentence = (sabiResponse ?? '').split(/[.!]/)
          .filter((s: string) => s.trim()).pop()?.trim() ?? ''
        const isYesNo = /^(are|is|do|will|can)\b/i.test(lastSentence) ||
          lastSentence.toLowerCase().endsWith('first?') ||
          lastSentence.toLowerCase().endsWith('next?')

        if (isYesNo) {
          finalComponent.component_data.options = ['Yes — on it', 'Not yet', 'Something came up']
        } else {
          // Extract named items from response
          const named = (sabiResponse ?? '').match(
            /\b(Vertex AI|Tracy|Dad|Mum|ECO|Theraptly|dissertation|SabiOS|Pastor Lekan|David)\b/g
          )
          finalComponent.component_data.options = named && Array.from(new Set(named)).length >= 2
            ? Array.from(new Set(named)).slice(0, 3) as string[]
            : ['Yes', 'Not yet', 'Tell me more']
        }
      }
    }

    // Block 2 — Force focus_block from keywords even if AI missed it
    const focusKeywords = ['timer', 'minutes', 'focus', 'lock in', 'block time']
    const hasFocus = focusKeywords.some(k => lastUserMessage.toLowerCase().includes(k))
    if (hasFocus && !finalComponent?.render_component) {
      const durationMatch = lastUserMessage.match(/(\d+)\s*(?:minute|min|mins)/)
      const taskMatch = lastUserMessage.match(/(?:on|for)\s+([a-zA-Z0-9\s]+?)(?:\s+(?:for|in)\s+\d|$)/i)
      finalComponent = {
        render_component: true,
        component_type: 'focus_block',
        confidence_check_passed: true,
        reason: 'Focus keyword detected',
        component_data: {
          task_text: taskMatch ? taskMatch[1].trim() : 'Focus task',
          duration_minutes: durationMatch ? parseInt(durationMatch[1]) : null,
          title: 'Lock in',
          options: [],
        },
      }
    }

    return NextResponse.json({ component: finalComponent })
  } catch (error: unknown) {
    console.error("Component Decision Error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
