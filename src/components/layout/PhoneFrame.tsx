export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: '100vw',
      minHeight: '100dvh',
      background: '#2A1E14',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '430px',
        minHeight: '100dvh',
        margin: '0 auto',
        background: 'var(--ww)',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 'clamp(0px, calc((100vw - 430px) * 999), 40px)',
        overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  )
}
