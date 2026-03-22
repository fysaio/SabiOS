'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

export interface BriefingStep {
  type: 'yesterday' | 'priority' | 'person' | 'schedule' | 'ready'
  title?: string
  content?: string
  items?: string[]
  personName?: string
  personContext?: string
  taskName?: string
}

interface MorningBriefingProps {
  open: boolean
  steps: BriefingStep[]
  onComplete: () => void
  userName: string
  streakCount: number
}

export function MorningBriefing({
  open,
  steps,
  onComplete,
  userName,
  streakCount,
}: MorningBriefingProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const router = useRouter()

  if (!steps.length) return null

  const current = steps[stepIndex]
  const isLast = stepIndex === steps.length - 1
  const progress = ((stepIndex + 1) / steps.length) * 100

  const next = () => {
    if (isLast) {
      onComplete()
      return
    }
    setDirection(1)
    setStepIndex(i => i + 1)
  }

  const startFocus = (taskName: string, minutes: number) => {
    onComplete()
    setTimeout(() => {
      router.push(
        `/focus?task=${encodeURIComponent(taskName)}&duration=${minutes}`
      )
    }, 200)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="morning-briefing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--ww)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Progress bar */}
          <div style={{ height: 3, background: 'var(--bd)', flexShrink: 0 }}>
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--tc), #E8722A)',
              }}
            />
          </div>

          {/* Header */}
          <div style={{
            padding: '16px 24px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}>
            <span style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: 10,
              fontWeight: 500,
              color: 'var(--st)',
              letterSpacing: '1px',
            }}>
              {stepIndex + 1} of {steps.length}
            </span>
            <span style={{
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: '-0.5px',
            }}>
              <span style={{ color: 'var(--tc)' }}>Sabi</span>
              <span style={{ color: 'var(--bl)' }}>OS</span>
            </span>
            <button
              onClick={onComplete}
              style={{
                fontSize: 12,
                color: 'var(--st)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              Skip
            </button>
          </div>

          {/* Step content */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 28px',
            overflow: 'hidden',
          }}>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={stepIndex}
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              >

                {/* ── YESTERDAY ─────────────────── */}
                {current.type === 'yesterday' && (
                  <div>
                    <p style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: 10,
                      fontWeight: 500,
                      color: 'var(--st)',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      marginBottom: 20,
                    }}>
                      Yesterday
                    </p>
                    <h2 style={{
                      fontSize: 28,
                      fontWeight: 900,
                      letterSpacing: '-1px',
                      color: 'var(--ch)',
                      lineHeight: 1.2,
                      marginBottom: 20,
                    }}>
                      {current.title ?? `Morning ${userName}.`}
                    </h2>

                    {current.items && current.items.length > 0 ? (
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        marginBottom: 8,
                      }}>
                        {current.items.map((item, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.12 }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 12,
                              padding: '12px 16px',
                              background: 'var(--green-l)',
                              border: '1px solid #A8D8B8',
                              borderRadius: 14,
                            }}
                          >
                            <svg
                              width="14" height="14" viewBox="0 0 24 24"
                              fill="none" stroke="var(--green)"
                              strokeWidth="2.5" strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: 'var(--green)',
                            }}>
                              {item}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p style={{
                        fontSize: 15,
                        color: 'var(--mid)',
                        lineHeight: 1.65,
                      }}>
                        {current.content ?? 'Nothing logged yesterday. Today is a fresh start.'}
                      </p>
                    )}

                    {streakCount > 0 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        style={{
                          marginTop: 16,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span style={{ fontSize: 14 }}>
                          {streakCount >= 14 ? '🔥' : '⚡'}
                        </span>
                        <span style={{
                          fontFamily: 'DM Mono, monospace',
                          fontSize: 11,
                          color: 'var(--tc)',
                          fontWeight: 500,
                        }}>
                          {streakCount} day streak
                        </span>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* ── PRIORITY ──────────────────── */}
                {current.type === 'priority' && (
                  <div>
                    <p style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: 10,
                      fontWeight: 500,
                      color: 'var(--tc)',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      marginBottom: 20,
                    }}>
                      Today
                    </p>
                    <h2 style={{
                      fontSize: 26,
                      fontWeight: 900,
                      letterSpacing: '-1px',
                      color: 'var(--ch)',
                      lineHeight: 1.25,
                      marginBottom: 12,
                    }}>
                      {current.title}
                    </h2>
                    <p style={{
                      fontSize: 15,
                      color: 'var(--mid)',
                      lineHeight: 1.65,
                    }}>
                      {current.content}
                    </p>
                  </div>
                )}

                {/* ── PERSON ────────────────────── */}
                {current.type === 'person' && (
                  <div>
                    <p style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: 10,
                      fontWeight: 500,
                      color: 'var(--bl)',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      marginBottom: 20,
                    }}>
                      Reach out
                    </p>
                    <div style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: 'var(--tc-l)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 24,
                      fontWeight: 700,
                      color: 'var(--tc)',
                      marginBottom: 16,
                    }}>
                      {current.personName?.charAt(0)}
                    </div>
                    <h2 style={{
                      fontSize: 28,
                      fontWeight: 900,
                      letterSpacing: '-1px',
                      color: 'var(--ch)',
                      marginBottom: 8,
                    }}>
                      {current.personName}
                    </h2>
                    <p style={{
                      fontSize: 15,
                      color: 'var(--mid)',
                      lineHeight: 1.65,
                    }}>
                      {current.personContext}
                    </p>
                  </div>
                )}

                {/* ── SCHEDULE ──────────────────── */}
                {current.type === 'schedule' && (
                  <div>
                    <p style={{
                      fontFamily: 'DM Mono, monospace',
                      fontSize: 10,
                      fontWeight: 500,
                      color: 'var(--st)',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      marginBottom: 20,
                    }}>
                      How long do you need?
                    </p>
                    <h2 style={{
                      fontSize: 26,
                      fontWeight: 900,
                      letterSpacing: '-1px',
                      color: 'var(--ch)',
                      lineHeight: 1.25,
                      marginBottom: 24,
                    }}>
                      {current.taskName}
                    </h2>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                    }}>
                      {[25, 45, 60, 90].map(mins => (
                        <motion.button
                          key={mins}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => startFocus(current.taskName ?? '', mins)}
                          style={{
                            padding: '18px 12px',
                            background: 'var(--sf)',
                            border: '1.5px solid var(--bd)',
                            borderRadius: 16,
                            cursor: 'pointer',
                            fontFamily: 'Outfit, sans-serif',
                            transition: 'all 0.15s',
                          }}
                        >
                          <p style={{
                            fontSize: 22,
                            fontWeight: 900,
                            color: 'var(--ch)',
                            margin: 0,
                            letterSpacing: '-0.5px',
                          }}>
                            {mins}
                          </p>
                          <p style={{
                            fontFamily: 'DM Mono, monospace',
                            fontSize: 9,
                            color: 'var(--st)',
                            letterSpacing: '1px',
                            margin: '3px 0 0',
                          }}>
                            minutes
                          </p>
                        </motion.button>
                      ))}
                    </div>
                    <button
                      onClick={next}
                      style={{
                        marginTop: 14,
                        width: '100%',
                        textAlign: 'center',
                        fontSize: 13,
                        color: 'var(--st)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontFamily: 'Outfit, sans-serif',
                      }}
                    >
                      I&apos;ll figure out the time myself
                    </button>
                  </div>
                )}

                {/* ── READY ─────────────────────── */}
                {current.type === 'ready' && (
                  <div style={{ textAlign: 'center' }}>
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 22,
                        background: 'var(--tc-l)',
                        margin: '0 auto 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <svg width="36" height="36" viewBox="0 0 96 96" fill="none">
                        <rect x="12" y="12" width="30" height="30" rx="7" fill="#C4572A" />
                        <rect x="54" y="12" width="30" height="30" rx="7" fill="#3D7AB5" />
                        <rect x="12" y="54" width="30" height="30" rx="7" fill="#C8BDB0" />
                        <rect x="54" y="54" width="30" height="30" rx="7"
                          fill="#C4572A" opacity="0.28" />
                      </svg>
                    </motion.div>
                    <h2 style={{
                      fontSize: 30,
                      fontWeight: 900,
                      letterSpacing: '-1.2px',
                      color: 'var(--ch)',
                      marginBottom: 10,
                    }}>
                      {userName ? `Let's go, ${userName}.` : "Let's go."}
                    </h2>
                    <p style={{
                      fontSize: 15,
                      color: 'var(--mid)',
                      lineHeight: 1.65,
                    }}>
                      {current.content ?? 'Your day is laid out. Take it one thing at a time.'}
                    </p>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom CTA — hidden on schedule step (it has its own buttons) */}
          {current.type !== 'schedule' && (
            <div style={{ padding: '16px 28px 40px', flexShrink: 0 }}>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={next}
                style={{
                  width: '100%',
                  background: isLast ? 'var(--tc)' : 'var(--ch)',
                  color: 'white',
                  fontFamily: 'Outfit, sans-serif',
                  fontSize: 16,
                  fontWeight: 700,
                  border: 'none',
                  borderRadius: 16,
                  padding: '18px',
                  cursor: 'pointer',
                  boxShadow: isLast
                    ? '0 4px 20px rgba(196,87,42,.30)'
                    : '0 4px 20px rgba(26,22,16,.20)',
                  letterSpacing: '-0.2px',
                }}
              >
                {isLast ? "Let's go →" : 'Got it →'}
              </motion.button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
