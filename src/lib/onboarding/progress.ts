export interface OnboardingCategory {
  key: string
  label: string
  weight: number        // how much % this contributes when filled
  question?: string     // what SabiOS should ask if this is missing
  filled: boolean
}

export const ONBOARDING_CATEGORIES: OnboardingCategory[] = [
  { key: 'name',             label: 'Your name',              weight: 10, filled: false },
  { key: 'life_stage',       label: 'Life stage',             weight: 10, filled: false },
  { key: 'primary_areas',    label: 'Main life areas',        weight: 15, filled: false },
  { key: 'key_people',       label: 'Key people',             weight: 10, filled: false },
  { key: 'daily_rhythm',     label: 'Daily rhythm',           weight: 15, filled: false },
  { key: 'morning_style',    label: 'Morning style',          weight: 10, filled: false },
  { key: 'primary_goal',     label: 'Primary goal',           weight: 15, filled: false },
  { key: 'primary_pain',     label: 'What always slips',      weight: 15, filled: false },
]

export function calculateProgress(categories: OnboardingCategory[]): number {
  return categories
    .filter(c => c.filled)
    .reduce((sum, c) => sum + c.weight, 0)
}

export function getMissingCategories(categories: OnboardingCategory[]): OnboardingCategory[] {
  return categories.filter(c => !c.filled)
}

export function isReadyToUnlock(categories: OnboardingCategory[]): boolean {
  return calculateProgress(categories) >= 80
}
