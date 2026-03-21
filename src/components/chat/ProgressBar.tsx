'use client'

interface ProgressBarProps {
  /** Progress value from 0 to 100 */
  value: number
  /** Height in pixels */
  height?: number
}

export function ProgressBar({ value, height = 3 }: ProgressBarProps) {
  return (
    <div style={{
      width: '100%', height,
      background: 'var(--bd)',
      borderRadius: height / 2,
      overflow: 'hidden'
    }}>
      <div style={{
        width: `${Math.min(Math.max(value, 0), 100)}%`,
        height: '100%',
        background: 'linear-gradient(90deg, var(--tc), var(--mu))',
        borderRadius: height / 2,
        transition: 'width 0.4s ease'
      }} />
    </div>
  )
}
