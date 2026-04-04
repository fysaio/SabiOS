'use client'
import { memo } from 'react'
import { motion } from 'framer-motion'

interface SabiBubbleProps {
  text: string
  delay?: number
  isStreaming?: boolean
}

function FormattedText({ text }: { text: string }) {
  if (!text) return null

  // Split by bold **text** or [mention] (multiline bold supported)
  const parts = text.split(/(\*\*[\s\S]*?\*\*|\[[^\]]+\])/g)

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          const content = part.slice(2, -2)
          return <strong key={i}><FormattedText text={content} /></strong>
        }
        if (part.startsWith('[') && part.endsWith(']')) {
          const content = part.slice(1, -1)
          return (
            <em
              key={i}
              style={{
                color: 'var(--tc)',
                fontStyle: 'normal',
                fontWeight: 600,
              }}
            >
              <FormattedText text={content} />
            </em>
          )
        }
        return part
      })}
    </>
  )
}

const springTransition = { type: 'spring' as const, stiffness: 320, damping: 26 }

export const SabiBubble = memo(function SabiBubble({ text, delay = 0, isStreaming = false }: SabiBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...springTransition, delay }}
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
        >
          <FormattedText text={text} />
        </p>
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
