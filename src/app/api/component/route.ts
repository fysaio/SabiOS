import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'
import { componentPrompt } from '@/lib/prompts/component'

export async function POST(req: Request) {
  try {
    const { messages, sabiResponse } = await req.json()

    // Grab the last user message
    const lastUserMessage = messages[messages.length - 1]?.content || ''
    
    // Combine context
    const textContext = `USER MESSAGE: ${lastUserMessage}\nSABI RESPONSE: ${sabiResponse || ''}`

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      system: componentPrompt,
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

    const finalComponent = object
    
    // Fallback extraction logic for choice cards
    if (finalComponent.render_component && finalComponent.component_type === 'choice_card') {
      const options = finalComponent.component_data?.options ?? []
      
      // Detect bad options — too long or are questions
      const hasBadOptions = Array.isArray(options) && options.some((opt: string) => 
        opt.length > 50 || opt.endsWith('?') || opt.includes('*')
      )
      
      if (hasBadOptions || !Array.isArray(options) || options.length === 0) {
        if (!finalComponent.component_data) {
          finalComponent.component_data = {}
        }
        
        // Extract real options from the AI response
        // Look for yes/no questions first
        if (sabiResponse && sabiResponse.includes('?')) {
          const question = sabiResponse.split('?')[0]
          
          // If it's a yes/no question
          if (question.toLowerCase().includes('are you') || 
              question.toLowerCase().includes('do you') ||
              question.toLowerCase().includes('can you') ||
              question.toLowerCase().includes('will you')) {
            finalComponent.component_data.options = ['Yes', 'Not yet', 'Need more context']
          }
          // If it mentions specific items
          else {
            // Extract capitalised proper nouns and task names as options
            const words = sabiResponse.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*/g) ?? []
            const filtered = words.filter((w: string) => 
              w.length > 2 && 
              !['The', 'So', 'And', 'But', 'Or', 'SabiOS'].includes(w)
            )
            if (filtered.length >= 2) {
              finalComponent.component_data.options = filtered.slice(0, 3)
            } else {
              finalComponent.component_data.options = ['Yes', 'Not yet', 'Something else']
            }
          }
        } else {
          finalComponent.component_data.options = ['Yes', 'Not yet', 'Something else']
        }
      }
    }

    return NextResponse.json({ component: finalComponent })
  } catch (error: unknown) {
    console.error("Component Decision Error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
