'use client'
import { useRef, useEffect, ReactNode } from 'react'

interface MessageListProps {
  children: ReactNode
  /** Dependency array that triggers auto-scroll */
  scrollDeps?: unknown[]
}

export function MessageList({ children, scrollDeps = [] }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, scrollDeps)

  return (
    <div
      ref={scrollRef}
      style={{
        flex: 1,
        padding: '18px 20px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 14
      }}
    >
      {children}
    </div>
  )
}
