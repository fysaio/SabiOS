'use client'
import { motion } from 'framer-motion'
import { memo } from 'react'

interface SabiBubbleProps {
  text: string
  delay?: number
  isStreaming?: boolean
}

// SabiSpeed optimization:
// SabiBubble re-renders on every message append because parent messages array changes.
// Wrapping in React.memo prevents re-rendering old messages where props (text, delay) haven't changed.
export const SabiBubble = memo(function SabiBubble({ text, delay = 0, isStreaming = false }: SabiBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26, delay }}
      style={{ maxWidth: '88%', alignSelf: 'flex-start' }}
    >
      <p style={{
        fontFamily: 'DM Mono, monospace',
        fontSize: 9,
        fontWeight: 500,
        color: 'var(--tc)',
        letterSpacing: '1.5px',
        textTransform: 'uppercase',
        marginBottom: 5,
        paddingLeft: 2,
      }}>
        SabiOS
      </p>
      <div style={{
        background: 'var(--sf)',
        border: '1px solid var(--bd)',
        borderRadius: '4px 20px 20px 20px',
        padding: '13px 16px',
        boxShadow: '0 1px 6px rgba(26,22,16,.06)',
      }}>
        <p
          style={{
            fontSize: 14,
            color: 'var(--ch)',
            lineHeight: 1.65,
            fontWeight: 400,
            margin: 0,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
          }}
          dangerouslySetInnerHTML={{
            __html: text
              .replace(/\n/g, '<br/>')
              /* bold **word** */
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              /* highlight [name] mentions */
              .replace(/\[([^\]]+)\]/g, '<em style="color:var(--tc);font-style:normal;font-weight:600">$1</em>'),
          }}
        />
        {isStreaming && (
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{
              display: 'inline-block',
              width: 2,
              height: 14,
              background: 'var(--tc)',
              marginLeft: 2,
              borderRadius: 1,
              verticalAlign: 'text-bottom',
            }}
          />
        )}
      </div>
    </motion.div>
  )
})
