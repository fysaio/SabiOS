import { z } from 'zod'

/**
 * Zod schema for the component decision call output.
 */
export const componentDecisionSchema = z.object({
  render_component: z.boolean(),
  component_type: z.enum([
    'task_drop',
    'reminder_confirm',
    'choice_card',
    'focus_block',
    'day_summary',
    'people_ping',
    'upgrade_card',
    'brain_dump',
    'none'
  ]),
  component_data: z.object({
    title: z.string().optional(),
    subtitle: z.string().optional(),
    question: z.string().optional(),
    options: z.array(z.string()).optional(),
    action_label: z.string().optional(),
    task_text: z.string().optional(),
    duration_minutes: z.number().optional(),
    urgency: z.string().optional(),
    person_name: z.string().optional(),
    pending_action: z.string().optional(),
    limit_type: z.string().optional(),
    current_usage: z.number().optional(),
    max_limit: z.number().optional(),
  }).optional(),
  reasoning: z.string()
})

export type ValidatedComponentDecision = z.infer<typeof componentDecisionSchema>
