export type ComponentType =
  | 'choice_card'
  | 'task_drop'
  | 'reminder_confirm'
  | 'focus_block'
  | 'people_ping'
  | 'brain_dump'
  | 'day_summary'
  | 'upgrade_card'

export type ChoiceVariant = 'single' | 'multi' | 'rank'

export interface ComponentDecision {
  render_component: boolean
  component_type: ComponentType | null
  component_data: {
    title?: string
    subtitle?: string
    options?: string[]
    choice_variant?: ChoiceVariant
    person_name?: string
    person_context?: string
    suggested_time?: string
    task_text?: string
    task_urgency?: 'high' | 'medium' | 'low'
    duration_minutes?: 25 | 45 | 60 | 90
    action_label?: string
    upgrade_feature?: string
    current_usage?: string
  }
  confidence_check_passed: boolean
  reason: string
}
