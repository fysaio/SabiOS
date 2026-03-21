export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ maxWidth: 390, margin: '0 auto', minHeight: '100dvh', background: 'var(--ww)', position: 'relative', overflow: 'hidden' }}>
      {children}
    </div>
  )
}
