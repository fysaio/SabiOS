export function haptic(type: 'light' | 'medium' | 'success' = 'light') {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return
  const patterns = { light: [10], medium: [20], success: [10, 30, 10] }
  navigator.vibrate(patterns[type])
}
