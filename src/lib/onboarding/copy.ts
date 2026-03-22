import type { OnboardingCategory } from './progress'

export function getUnlockMessage(
  progress: number,
  categories: OnboardingCategory[]
): string {
  const missing = categories.filter(c => !c.filled)
  const missingLabels = missing.map(c => c.label.toLowerCase())

  if (progress === 100) {
    return `That's everything I need. I've got a solid picture of you now — your life, your rhythm, what matters, what slips. Your dashboard is ready whenever you are.\n\n→ Head to your day`
  }

  if (progress >= 80) {
    if (missingLabels.includes('what always slips')) {
      return `I've got enough to be useful — your life, your goals, your people. One thing I'm still missing: what's the thing that always slips through? The stuff that matters but never makes the list.\n\nYou can tell me now or jump in — I'll ask again when it feels right.`
    }
    if (missingLabels.includes('daily rhythm')) {
      return `Good picture forming. I know what you're building and who matters. Still want to understand how your days actually move — when you're sharp, when you fade.\n\nTell me or jump straight in — your day is already loading.`
    }
    return `I know enough to start being useful. There are a couple of things I'd still love to know — ${missingLabels.slice(0, 2).join(' and ')} — but we can get to those as we go.\n\nYour dashboard is unlocked. Want to keep filling this in or jump to your day?`
  }

  return ''
}
