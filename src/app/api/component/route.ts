import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { componentPrompt } from '@/lib/prompts/component'
import { z } from 'zod'
import { getGeminiModel } from '@/lib/gemini/conversation'

export async function POST(req: Request) {
  try {
    const { message, sabiResponse, extraction } = await req.json()

    // Pass everything to Gemini to decide if we pop a UI card
    const { object } = await generateObject({
      model: getGeminiModel(),
      system: componentPrompt,
      prompt: `USER MESSAGE: "${message}"\nSABI RESPONSE: "${sabiResponse}"\nEXTRACTION: ${JSON.stringify(extraction)}`,
      schema: z.object({
        render_component: z.boolean(),
        component_type: z.enum([
          'choice_card', 'task_drop', 'reminder_confirm', 
          'focus_block', 'people_ping', 'brain_dump', 
          'day_summary', 'upgrade_card'
        ]).nullable(),
        component_data: z.object({
          title: z.string().optional().nullable(),
          subtitle: z.string().optional().nullable(),
          options: z.array(z.string()).optional().nullable(),
          choice_variant: z.enum(['single', 'multi', 'rank']).optional().nullable(),
          person_name: z.string().optional().nullable(),
          person_context: z.string().optional().nullable(),
          suggested_time: z.string().optional().nullable(),
          task_text: z.string().optional().nullable(),
          task_urgency: z.enum(['high', 'medium', 'low']).optional().nullable(),
          duration_minutes: z.union([z.literal(25), z.literal(45), z.literal(60), z.literal(90)]).optional().nullable(),
          action_label: z.string().optional().nullable(),
          upgrade_feature: z.string().optional().nullable(),
          current_usage: z.string().optional().nullable(),
        }).optional(),
        confidence_check_passed: z.boolean(),
        reason: z.string(),
      }),
    })

    return NextResponse.json({ component: object })
  } catch (error: unknown) {
    console.error("Component Decision Error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
