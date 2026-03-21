'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PhoneFrame } from '@/components/layout/PhoneFrame'
import { TabBar } from '@/components/layout/TabBar'
import { MemoryPackage } from '@/types/memory'

export default function AboutPage() {
  const [memory, setMemory] = useState<MemoryPackage | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/memory')
      .then(res => res.json())
      .then(data => {
        setMemory(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [])

  // Flatten the complex nested MemoryPackage into simple key-Value pairs for the sleek UI
  const formatMemoryDump = () => {
    if (!memory) return {}
    
    return {
      "Identity": memory.user.name,
      "Location": memory.user.location || 'Not set',
      "Life Stage": memory.user.life_stage || 'Unknown',
      "Communication Style": memory.user.communication_style || 'Not set',
      "Primary Goal": memory.user.primary_goal || 'Not set',
      "Primary Pain Point": memory.user.primary_pain_point || 'Not set',
      "Emotional Baseline": memory.working?.emotional_baseline || 'Neutral',
      "Life Areas": memory.life_areas.map((la: { name: string }) => la.name).join(', ') || 'None explicitly tracked',
      "People Tracked": memory.people.map((p: { name: string; relationship_type: string | null }) => `${p.name} (${p.relationship_type || 'unknown'})`).join('\n') || 'None yet',
      "Week Priorities": memory.working?.week_priorities?.join('\n') || 'None set',
      "Streak": `${memory.streak_count} day${memory.streak_count !== 1 ? 's' : ''}`
    }
  }

  const memoryDump = formatMemoryDump()

  return (
    <PhoneFrame>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
        
        <div style={{ flex: 1, padding: '40px 24px', overflowY: 'auto' }}>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: 32, fontWeight: 900, color: 'var(--ch)', letterSpacing: '-1px', marginBottom: 8 }}
          >
            What I Know <br/>About You
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            style={{ fontSize: 15, color: 'var(--mid)', lineHeight: 1.6, marginBottom: 32 }}
          >
            This is your live memory package. Everything I use to give you context comes from here. 
            If something is wrong, just tell me in the chat.
          </motion.p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {loading ? (
              <p style={{ color: 'var(--mu)', textAlign: 'center', marginTop: 40, fontFamily: 'Outfit' }}>Assembling memory...</p>
            ) : Object.entries(memoryDump).map(([key, val], i) => (
              <motion.div 
                key={key}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                style={{
                  background: 'var(--sf)', border: '1px solid var(--bd)',
                  borderRadius: 16, padding: '16px 20px'
                }}
              >
                <p style={{ 
                  fontFamily: 'DM Mono, monospace', fontSize: 10, fontWeight: 500, 
                  color: 'var(--tc)', letterSpacing: '1px', textTransform: 'uppercase', 
                  marginBottom: 8 
                }}>
                  {key}
                </p>
                <p style={{ fontSize: 15, color: 'var(--ch)', fontWeight: 500, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                  {val as string}
                </p>
              </motion.div>
            ))}
          </div>

        </div>

        <TabBar />
      </div>
    </PhoneFrame>
  )
}
