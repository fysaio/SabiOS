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
          I missed that. Could you try again?
        </p>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onRetry} style={{
          fontSize: 12, fontWeight: 700, color: 'var(--red)',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'Outfit, sans-serif', marginLeft: 12,
        }}>
          Retry
        </motion.button>
      </div>
    </motion.div>
  )
}
