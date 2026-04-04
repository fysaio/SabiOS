'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createBrowserClient } from '@supabase/ssr'

interface ContactLog {
  id: string
  type: 'call' | 'message' | 'met' | 'missed'
  note: string | null
  logged_at: string
}

interface PersonDetailProps {
  open: boolean
  onClose: () => void
  personId: string
  name: string
  relationship: string
  pending_action: string | null
  contact_frequency: string
  days_since: number
}

const CONTACT_STYLES: Record<
  ContactLog['type'],
  { label: string; color: string; bg: string }
> = {
  call:    { label: 'Called',   color: 'var(--green)', bg: 'var(--green-l)' },
  message: { label: 'Messaged', color: 'var(--bl)',    bg: 'var(--bl-l)'    },
  met:     { label: 'Met',      color: 'var(--tc)',    bg: 'var(--tc-l)'    },
  missed:  { label: 'Missed',   color: 'var(--red)',   bg: 'var(--red-l)'   },
}

export function PersonDetail({
  open,
  onClose,
  personId,
  name,
  relationship,
  pending_action,
  contact_frequency,
  days_since,
}: PersonDetailProps) {
  const [log, setLog]       = useState<ContactLog[]>([])
  const [loading, setLoading] = useState(true)

  const isEven = name.charCodeAt(0) % 2 === 0

  // Urgency colour based on days since last contact
  const urgencyColor =
    days_since >= 14 ? 'var(--red)'
    : days_since >= 7  ? 'var(--tc)'
    : 'var(--green)'

  useEffect(() => {
    if (!open || !personId) return
    setLoading(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    supabase
      .from('contact_log')
      .select('id, type, note, logged_at')
      .eq('person_id', personId)
      .order('logged_at', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        setLog((data as ContactLog[]) ?? [])
        setLoading(false)
      })
  }, [open, personId])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="person-detail-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ position: 'fixed', inset: 0, zIndex: 60 }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(26,22,16,.32)',
              backdropFilter: 'blur(4px)',
            }}
          />

          {/* Sheet */}
          <motion.div
            key="person-detail-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'var(--sf)',
              borderRadius: '26px 26px 0 0',
              padding: '14px 20px 48px',
              maxHeight: '88dvh',
              overflowY: 'auto',
              boxShadow: '0 -6px 40px rgba(26,22,16,.14)',
            }}
          >
            {/* Handle */}
            <div style={{
              width: 34,
              height: 4,
              background: 'var(--bd)',
              borderRadius: 2,
              margin: '0 auto 20px',
            }} />

            {/* Person header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 20,
            }}>
              {/* Avatar */}
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: isEven ? 'var(--tc-l)' : 'var(--bl-l)',
                color: isEven ? 'var(--tc)' : 'var(--bl)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 700,
                flexShrink: 0,
              }}>
                {name.charAt(0).toUpperCase()}
              </div>

              {/* Name + relationship */}
              <div style={{ flex: 1 }}>
                <p style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: 'var(--ch)',
                  margin: 0,
                  letterSpacing: '-0.5px',
                }}>
                  {name}
                </p>
                <p style={{
                  fontSize: 12,
                  color: 'var(--st)',
                  margin: '2px 0 0',
                }}>
                  {relationship} · {contact_frequency}
                </p>
              </div>

              {/* Days since — coloured by urgency */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: urgencyColor,
                  margin: 0,
                  letterSpacing: '-1px',
                  lineHeight: 1,
                }}>
                  {days_since === 999 ? '∞' : days_since}
                </p>
                <p style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: 8,
                  color: 'var(--st)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  margin: '3px 0 0',
                }}>
                  days ago
                </p>
              </div>
            </div>

            {/* Pending action */}
            {pending_action && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'var(--tc-l)',
                  border: '1px solid var(--tc-m)',
                  borderRadius: 14,
                  padding: '12px 14px',
                  marginBottom: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: 'var(--tc)',
                  flexShrink: 0,
                }} />
                <p style={{
                  fontSize: 13,
                  color: 'var(--tc)',
                  fontWeight: 600,
                  margin: 0,
                  flex: 1,
                }}>
                  {pending_action}
                </p>
              </motion.div>
            )}

            {/* Contact history header */}
            <p style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: 9,
              fontWeight: 500,
              color: 'var(--bl)',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}>
              Contact history
            </p>

            {/* Loading skeleton */}
            {loading && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[1, 2, 3].map(i => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
                    style={{
                      height: 44,
                      background: 'var(--bd)',
                      borderRadius: 10,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && log.length === 0 && (
              <p style={{
                fontSize: 13,
                color: 'var(--st)',
                fontStyle: 'italic',
                lineHeight: 1.65,
              }}>
                No contact logged yet. Tell me in chat when you reach out —
                I&apos;ll keep track of it here.
              </p>
            )}

            {/* Log entries */}
            {!loading && log.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {log.map((entry, i) => {
                  const style = CONTACT_STYLES[entry.type]
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 0',
                        borderBottom:
                          i < log.length - 1 ? '1px solid var(--st-l)' : 'none',
                      }}
                    >
                      {/* Type icon */}
                      <div style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        background: style.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        {entry.type === 'missed' ? (
                          <span style={{
                            color: style.color,
                            fontWeight: 800,
                            fontSize: 16,
                            lineHeight: 1,
                          }}>
                            ✗
                          </span>
                        ) : (
                          <svg
                            width="12" height="12" viewBox="0 0 24 24"
                            fill="none" stroke={style.color}
                            strokeWidth="2.5" strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>

                      {/* Label + date */}
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--ch)',
                          margin: 0,
                        }}>
                          {style.label}
                          {entry.note && (
                            <span style={{
                              fontWeight: 400,
                              color: 'var(--mid)',
                            }}>
                              {' '}— {entry.note}
                            </span>
                          )}
                        </p>
                        <p style={{
                          fontFamily: 'DM Mono, monospace',
                          fontSize: 10,
                          color: 'var(--st)',
                          margin: 0,
                        }}>
                          {new Date(entry.logged_at).toLocaleDateString('en-NG', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}