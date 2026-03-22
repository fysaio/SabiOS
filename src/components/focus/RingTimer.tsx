'use client'

interface RingTimerProps {
  /** Seconds remaining — preferred over progress */
  secondsRemaining?: number
  /** Total seconds for the session */
  totalSeconds?: number
  /** Progress value from 0 to 1 (legacy) */
  progress?: number
  /** Display text — auto-calculated from secondsRemaining if not provided */
  display?: string
  /** Subtitle text */
  subtitle?: string
  /** Ring size in pixels */
  size?: number
  /** Ring color CSS variable or hex */
  color?: string
}

export function RingTimer({
  secondsRemaining, totalSeconds, progress: legacyProgress,
  display: legacyDisplay, subtitle, size = 260, color = 'var(--tc)',
}: RingTimerProps) {
  const radius = (size / 2) - 10
  const circumference = 2 * Math.PI * radius

  // Calculate progress and display from seconds if available
  let progress: number
  let display: string

  if (secondsRemaining !== undefined && totalSeconds !== undefined) {
    progress = (totalSeconds - secondsRemaining) / totalSeconds
    const mins = Math.floor(secondsRemaining / 60)
    const secs = secondsRemaining % 60
    display = `${mins}:${secs.toString().padStart(2, '0')}`
  } else {
    progress = legacyProgress ?? 0
    display = legacyDisplay ?? '0:00'
  }

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--bd)" strokeWidth="6"
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ transition: 'stroke-dashoffset 1s linear' }}
          strokeLinecap="round"
        />
      </svg>

      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontFamily: 'DM Mono, monospace', fontSize: size * 0.215,
          fontWeight: 500, letterSpacing: '-2px', margin: 0, color: 'var(--ch)',
        }}>
          {display}
        </p>
        {subtitle && (
          <p style={{ fontSize: 13, color: 'var(--st)', marginTop: 4, opacity: 0.8 }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
