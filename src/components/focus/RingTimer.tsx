'use client'

interface RingTimerProps {
  /** Progress value from 0 to 1 */
  progress: number
  /** Display text (e.g., "12:30") */
  display: string
  /** Subtitle text */
  subtitle?: string
  /** Ring size in pixels */
  size?: number
  /** Ring color CSS variable or hex */
  color?: string
}

export function RingTimer({ progress, display, subtitle, size = 260, color = 'var(--tc)' }: RingTimerProps) {
  const radius = (size / 2) - 10
  const circumference = 2 * Math.PI * radius

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6"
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
          fontWeight: 500, letterSpacing: '-2px', margin: 0, color: 'white'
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
