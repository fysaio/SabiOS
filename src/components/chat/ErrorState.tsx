import { motion } from 'framer-motion'

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ padding: '0 20px 10px' }}>
      <div style={{
        background: 'var(--red-l)', border: '1px solid #E8B4B4',
        borderRadius: 14, padding: '12px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <p style={{ fontSize: 13, color: 'var(--red)', margin: 0 }}>
          That didn&apos;t go through. Give me a second.
        </p>
        <button onClick={onRetry} style={{
          fontSize: 12, fontWeight: 700, color: 'var(--red)',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'Outfit, sans-serif', marginLeft: 12,
        }}>
          Retry
        </button>
      </div>
    </motion.div>
  )
}
