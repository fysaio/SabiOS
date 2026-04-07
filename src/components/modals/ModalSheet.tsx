'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useRef } from 'react'

interface ModalSheetProps {
  open: boolean
  onClose?: () => void
  children: React.ReactNode
  badgeLabel?: string
  badgeVariant?: 'single' | 'multi' | 'rank' | 'focus' | 'reminder' | 'task' | 'wrap'
  question?: string
  subtitle?: string
  counter?: string
}

const BADGE: Record<string, { bg: string; color: string }> = {
  single:   { bg: 'var(--tc-l)',    color: 'var(--tc)'    },
  multi:    { bg: 'var(--bl-l)',    color: 'var(--bl)'    },
  rank:     { bg: 'var(--green-l)', color: 'var(--green)' },
  focus:    { bg: 'var(--green-l)', color: 'var(--green)' },
  reminder: { bg: 'var(--bl-l)',    color: 'var(--bl)'    },
  task:     { bg: 'var(--tc-l)',    color: 'var(--tc)'    },
  wrap:     { bg: 'var(--tc-l)',    color: 'var(--tc)'    },
}

export function ModalSheet({
  open,
  onClose,
  badgeLabel,
  badgeVariant,
  question,
  subtitle,
  counter,
  children
}: ModalSheetProps) {
  const b = BADGE[badgeVariant || 'single']
  const sheetRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement
      // Small timeout ensures the element is mounted before focusing
      setTimeout(() => {
        if (sheetRef.current) {
          sheetRef.current.focus()
        }
      }, 50)
    } else {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus()
      }
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{
            position: 'absolute', inset: 0, zIndex: 50,
          }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'absolute', inset: 0,
              background: 'rgba(26,22,16,.28)',
            }}
          />

          {/* Sheet */}
          <motion.div
            key="modal-sheet"
            ref={sheetRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={question ? 'modal-title' : undefined}
            aria-describedby={subtitle ? 'modal-desc' : undefined}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38, mass: 0.9 }}
            style={{
              position: 'absolute',
              bottom: 0, left: 0, right: 0,
              background: 'var(--sf)',
              outline: 'none', // Remove default focus outline when shifted programmatically
              borderRadius: '26px 26px 0 0',
              padding: '14px 20px 44px',
              boxShadow: '0 -6px 40px rgba(26,22,16,.14)',
              maxHeight: '80dvh',
              overflowY: 'auto',
            }}
          >
            {/* Handle */}
            <div style={{
              width: 34, height: 4,
              background: 'var(--bd)',
              borderRadius: 2,
              margin: '0 auto 16px',
            }} />

            {/* Counter + badge row */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}>
              {counter && (
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: 10, fontWeight: 500,
                  color: 'var(--st)', letterSpacing: '0.5px',
                }}>
                  {counter}
                </span>
              )}
              <span style={{
                fontSize: 9, fontWeight: 700,
                letterSpacing: '1.2px', textTransform: 'uppercase',
                padding: '4px 11px', borderRadius: 20,
                background: b.bg, color: b.color,
                marginLeft: 'auto',
              }}>
                {badgeLabel}
              </span>
            </div>

            {/* Question */}
            <p id="modal-title" style={{
              fontSize: 18, fontWeight: 800,
              color: 'var(--ch)', marginBottom: subtitle ? 4 : 18,
              lineHeight: 1.3, letterSpacing: '-0.4px',
            }}>
              {question}
            </p>

            {subtitle && (
              <p id="modal-desc" style={{ fontSize: 13, color: 'var(--mid)', marginBottom: 18 }}>
                {subtitle}
              </p>
            )}

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
