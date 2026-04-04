export type HapticType = 'light' | 'medium' | 'success'

const PATTERNS: Record<HapticType, number[]> = {
  light:   [10],
  medium:  [20],
  success: [10, 30, 10],
}

export function haptic(type: HapticType = 'light'): void {
  // Android/Chrome only — silently no-ops on iOS and unsupported browsers
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return
  try {
    navigator.vibrate(PATTERNS[type])
  } catch {
    // Fail silently — haptics are an enhancement not a feature
  }
}
