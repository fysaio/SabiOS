export function getLagosTime() {
  return new Date().toLocaleTimeString('en-NG', { timeZone: 'Africa/Lagos', hour12: false })
}
