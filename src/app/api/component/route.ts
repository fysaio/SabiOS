export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'
import { COMPONENT_SYSTEM_PROMPT } from '@/lib/prompts/component'

const ComponentDataSchema = z.object({
  title: z.string(),
  subtitle: z.string().nullable().optional(),
  choice_variant: z.enum(['single', 'multi', 'rank']).nullable().optional(),
  options: z.array(z.string()).optional().default([]),
  duration_minutes: z.number().nullable().optional(),
  task_text: z.string().nullable().optional(),
  person_name: z.string().nullable().optional(),
  person_context: z.string().nullable().optional(),
  scheduled_time: z.string().nullable().optional(),
  action: z.string().nullable().optional(),
})

const ComponentDecisionSchema = z.object({
  render_component: z.boolean(),
  component_type: z.enum([
    'single_choice',
    'multi_choice',
    'rank',
    'focus_block',
    'reminder',
    'people_ping',
    'choice_card',
    'task_drop',
    'reminder_confirm',
    'brain_dump',
    'day_summary',
    'upgrade_card',
    'null'
  ]).nullable().optional(),
  confidence_check_passed: z.boolean(),
  reason: z.string(),
  component_data: ComponentDataSchema.nullable().optional(),
})

export async function POST(req: Request) {
  try {
    const { messages, message, sabiResponse } = await req.json()

    // Grab the last user message
    const lastUserMessage = message || (messages && messages.length > 0 ? messages[messages.length - 1]?.content : '') || ''
    
    // Combine context
    const textContext = `USER MESSAGE: ${userMessage || ''}\nSABI RESPONSE: ${sabiResponse || ''}`

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      system: COMPONENT_SYSTEM_PROMPT,
      prompt: textContext,
      schema: ComponentDecisionSchema,
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let finalComponent = object as any

    // After zodParsed succeeds, run contamination check
    if (finalComponent.render_component && finalComponent.component_data?.options) {
      const options = finalComponent.component_data.options
      const contaminated = options.some((opt: string) =>
        opt.length > 60 ||
        opt.endsWith('?') ||
        (sabiResponse?.length > 0 && sabiResponse.includes(opt))
      )

      if (contaminated || options.length === 0) {
        // Replace with sensible defaults — do not kill the component
        const lastSentence = (sabiResponse ?? '').split(/[.!]/)
          .filter((s: string) => s.trim()).pop()?.trim() ?? ''

        const isYesNo = /^(are|is|do|will|can|should)\b/i.test(lastSentence) ||
          /\b(first|next|today|now)\?$/.test(lastSentence)

        finalComponent.component_data.options = isYesNo
          ? ['Yes — on it', 'Not yet', 'Something came up']
          : extractNamedOptions(sabiResponse ?? '')
      }
    }

    // Force focus_block from keywords even if AI missed it
    const focusKeywords = ['timer', 'minutes', 'focus', 'lock in', 'block time', 'session']
    if (
      focusKeywords.some(k => (userMessage || '').toLowerCase().includes(k)) &&
      !finalComponent?.render_component
    ) {
      const durationMatch = (userMessage || '').match(/(\d+)\s*(?:minute|min|mins)/i)
      finalComponent = {
        render_component: true,
        component_type: 'focus_block',
        confidence_check_passed: true,
        reason: 'Focus keyword in user message',
        component_data: {
          task_text: extractTaskFromMessage(userMessage || ''),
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

function extractTaskFromMessage(message: string): string {
  const patterns = [
    /(?:on|for|to fix|to build|to write|to finish|to sort)\s+(.+?)(?:\s+for|\s+in|\s+timer|$)/i,
    /\d+\s+minutes?\s+(?:on|for|to)?\s+(.+)/i,
  ]
  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match) {
      const task = match[match.length - 1].trim()
      if (task.length > 3 && task.length < 60) return task
    }
  }
  return 'Focus session'
}

function extractNamedOptions(sabiResponse: string): string[] {
  const named = sabiResponse.match(
    /\b(Vertex AI|Tracy|Dad|Mum|ECO|Theraptly|dissertation|SabiOS|Pastor Lekan|David)\b/g
  )
  if (named && Array.from(new Set(named)).length >= 2) {
    return Array.from(new Set(named)).slice(0, 3) as string[]
  }
  return ['Yes', 'Not yet', 'Tell me more']
}
