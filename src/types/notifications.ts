export type NotificationType =
  | 'morning_briefing'
  | 'midday_checkin'
  | 'task_nudge'
  | 'reminder_confirm'
  | 'evening_wrap'
  | 'habit_check'
  | 'people_ping'
  | 'reengagement'
  | 'streak_alert'
  | 'low_energy_check'
  | 'win_celebration'

export interface NotificationPayload {
  type: NotificationType
  title: string
  body: string
  url?: string
}
