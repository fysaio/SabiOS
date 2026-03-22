import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { componentPrompt } from '@/lib/prompts/component'
import { z } from 'zod'
import { getGeminiModel } from '@/lib/gemini/conversation'
import { buildMemoryPackage } from '@/lib/memory/assembler'

export async function POST(req: Request) {
  try {
    const { message, userId, sabiResponse } = await req.json()

    // Pass everything to Gemini to decide if we pop a UI card
    const memory = await buildMemoryPackage(userId)
    const promptText = `USER MESSAGE: "${message}"\nMEMORY: ${JSON.stringify(memory)}${sabiResponse ? `\nSABI RESPONSE: "${sabiResponse}"` : ''}`

    const { object } = await generateObject({
      model: getGeminiModel(),
      system: componentPrompt,
      prompt: promptText,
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

    const finalComponent = object
    if (finalComponent.component_type === 'choice_card' && sabiResponse) {
      const opts = finalComponent.component_data?.options || []
      const isGeneric = opts.length === 0 || (opts.length <= 2 && opts.some(o => ['yes', 'no'].includes(o.toLowerCase())))
      if (isGeneric) {
        // Simple extraction: split by commas, "or", or newlines
        const cleaned = sabiResponse.replace(/[?.!]/g, '')
        let extracted: string[] = []
        if (cleaned.includes('\n')) {
          extracted = cleaned.split('\n').map((s: string) => s.replace(/^- /, '').trim()).filter((s: string) => s.length > 0)
        } else if (cleaned.includes(',')) {
          extracted = cleaned.split(/,|\bor\b/).map((s: string) => s.trim()).filter((s: string) => s.length > 0)
        } else if (cleaned.includes(' or ')) {
          extracted = cleaned.split(' or ').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
        }
        
        if (extracted.length >= 2) {
          finalComponent.component_data = {
            ...finalComponent.component_data,
            options: extracted.slice(0, 4).map((s: string) => s.charAt(0).toUpperCase() + s.slice(1))
          }
        }
      }
    }

    return NextResponse.json({ component: finalComponent })
  } catch (error: unknown) {
    console.error("Component Decision Error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
