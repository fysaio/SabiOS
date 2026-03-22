'use client'

interface PhoneFrameProps {
  children: React.ReactNode
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <>
      {/* Desktop: centered phone frame on dark background */}
      <style>{`
        @media (min-width: 481px) {
          .app-outer {
            width: 100vw;
            min-height: 100vh;
            background: #1A1610;
            display: flex;
            align-items: flex-start;
            justify-content: center;
          }
          .app-outer::before {
            content: '';
            position: fixed;
            inset: 0;
            background:
              radial-gradient(ellipse 80% 60% at 20% 20%, rgba(196,87,42,.14) 0%, transparent 60%),
              radial-gradient(ellipse 60% 80% at 80% 80%, rgba(61,122,181,.10) 0%, transparent 60%);
            pointer-events: none;
          }
          .app-inner {
            width: 430px;
            min-height: 100vh;
            min-height: 100dvh;
            background: var(--ww);
            border-radius: 40px;
            overflow: hidden;
            position: relative;
            display: flex;
            flex-direction: column;
            box-shadow: 0 32px 80px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.06);
            margin: 24px 0;
          }
        }

        @media (max-width: 480px) {
          .app-outer {
            width: 100%;
            background: var(--ww);
          }
          .app-inner {
            width: 100%;
            min-height: 100vh;
            min-height: 100dvh;
            background: var(--ww);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            position: relative;
            border-radius: 0;
            box-shadow: none;
          }
        }
      `}</style>

      <div className="app-outer">
        <div className="app-inner">
          {children}
        </div>
      </div>
    </>
  )
}
