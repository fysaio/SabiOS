import { motion } from 'framer-motion'

interface StatusBarProps {
  time?: string
  showProgress?: boolean
  progressValue?: number
}

export function StatusBar({
  time = '07:12',
  showProgress = false,
  progressValue = 0,
}: StatusBarProps) {
  return (
    <>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 'max(14px, env(safe-area-inset-top)) 20px 6px',
        flexShrink: 0,
        position: 'relative',
        zIndex: 10,
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: 13,
          fontWeight: 500,
          color: 'var(--ch)',
          letterSpacing: '-0.3px',
        }}>
          {time}
        </span>

        <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '-0.5px' }}>
          <span style={{ color: 'var(--tc)' }}>Sabi</span>
          <span style={{ color: 'var(--bl)' }}>OS</span>
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
            <rect x="0" y="4" width="3" height="7" rx="1" fill="var(--st)" opacity="0.5"/>
            <rect x="4" y="2.5" width="3" height="8.5" rx="1" fill="var(--st)" opacity="0.7"/>
            <rect x="8" y="1" width="3" height="10" rx="1" fill="var(--st)"/>
            <rect x="12" y="0" width="3" height="11" rx="1" fill="var(--ch)"/>
          </svg>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <rect x="0.5" y="0.5" width="13" height="10" rx="2" stroke="var(--ch)" strokeWidth="1"/>
            <rect x="2" y="2" width="8" height="7" rx="1" fill="var(--ch)"/>
            <path d="M14 4.5V7.5C14.8 7.16 15.5 6.2 15.5 6C15.5 5.8 14.8 4.84 14 4.5Z" fill="var(--ch)"/>
          </svg>
        </div>
      </div>

      {showProgress && (
        <div style={{ padding: '0 20px 8px', flexShrink: 0 }}>
          <div style={{
            height: 3,
            background: 'var(--bd)',
            borderRadius: 2,
            overflow: 'hidden',
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressValue}%` }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--tc), #E8722A)',
                borderRadius: 2,
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
