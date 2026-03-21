'use client'
import { motion } from 'framer-motion'

interface OnboardingChatProps {
  messages: Array<{ id: string; role: string; text: string }>
  isStreaming: boolean
  progress: number
  onSend: (text: string) => void
}

/**
 * Onboarding conversation widget.
 * Wraps the chat messages with a progress indicator and warm intro style.
 */
export function OnboardingChat({ messages, isStreaming, progress, onSend }: OnboardingChatProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Progress indicator */}
      <div style={{ display: 'flex', gap: 6, padding: '0 4px' }}>
        {[1, 2, 3, 4, 5].map(step => (
          <div
            key={step}
            style={{
              flex: 1, height: 3, borderRadius: 2,
              background: progress >= step * 20
                ? 'var(--tc)'
                : 'var(--bd)',
              transition: 'background 0.3s ease'
            }}
          />
        ))}
      </div>

      {/* Messages */}
      {messages.map((m, i) => (
        <motion.div
          key={m.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          {m.role === 'assistant' ? (
            <div style={{
              background: 'var(--sf)', border: '1px solid var(--bd)',
              borderRadius: '18px 18px 18px 4px',
              padding: '14px 18px',
              maxWidth: '85%',
              fontSize: 15, color: 'var(--ch)',
              lineHeight: 1.5, fontFamily: 'Outfit'
            }}>
              {m.text}
            </div>
          ) : (
            <div style={{
              background: 'var(--tc)', color: 'white',
              borderRadius: '18px 18px 4px 18px',
              padding: '14px 18px',
              maxWidth: '85%',
              marginLeft: 'auto',
              fontSize: 15, lineHeight: 1.5, fontFamily: 'Outfit'
            }}>
              {m.text}
            </div>
          )}
        </motion.div>
      ))}

      {isStreaming && (
        <div style={{
          display: 'flex', gap: 5, padding: '14px 18px',
          background: 'var(--sf)', borderRadius: '18px 18px 18px 4px',
          maxWidth: 60
        }}>
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
              style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--st)' }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
