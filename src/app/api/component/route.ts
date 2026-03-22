import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { componentPrompt } from '@/lib/prompts/component'
import { z } from 'zod'
import { getGeminiModel } from '@/lib/gemini/conversation'
import { buildMemoryPackage } from '@/lib/memory/assembler'

export async function POST(req: Request) {
  try {
    const { message, userId } = await req.json()

    // Pass everything to Gemini to decide if we pop a UI card
    const memory = await buildMemoryPackage(userId)

    const { object } = await generateObject({
      model: getGeminiModel(),
      system: componentPrompt,
      prompt: `USER MESSAGE: "${message}"\nMEMORY: ${JSON.stringify(memory)}`,
      schema: z.object({
        render_component: z.boolean(),
        component_type: z.enum([
          'choice_card', 'task_drop', 'reminder_confirm', 
          'focus_block', 'people_ping', 'brain_dump', 
          'day_summary', 'upgrade_card'
        ]).optional(),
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

    return NextResponse.json({ component: object })
  } catch (error: unknown) {
    console.error("Component Decision Error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
