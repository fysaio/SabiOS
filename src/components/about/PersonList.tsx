'use client'
import { motion } from 'framer-motion'

interface Person {
  name: string
  relationship_type: string
  last_contact_date?: string
}

interface PersonListProps {
  people: Person[]
}

export function PersonList({ people }: PersonListProps) {
  if (people.length === 0) {
    return (
      <p style={{ fontSize: 14, color: 'var(--st)', textAlign: 'center', padding: 20 }}>
        No people tracked yet. Mention someone in chat and I&apos;ll remember them.
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {people.map((person, i) => (
        <motion.div
          key={person.name}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '12px 16px',
            background: 'var(--sf)', border: '1px solid var(--bd)',
            borderRadius: 14
          }}
        >
          {/* Avatar circle with initial */}
          <div style={{
            width: 40, height: 40, borderRadius: 20,
            background: `hsl(${person.name.charCodeAt(0) * 7 % 360}, 45%, 55%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 16, fontWeight: 700, fontFamily: 'Outfit',
            flexShrink: 0
          }}>
            {person.name.charAt(0).toUpperCase()}
          </div>

          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--ch)', fontFamily: 'Outfit', margin: 0 }}>
              {person.name}
            </p>
            <p style={{ fontSize: 12, color: 'var(--st)', margin: 0, marginTop: 2 }}>
              {person.relationship_type}
            </p>
          </div>

          {person.last_contact_date && (
            <span style={{
              fontSize: 10, color: 'var(--mu)', fontFamily: 'DM Mono',
              padding: '3px 8px', background: 'rgba(196,87,42,.08)',
              borderRadius: 6
            }}>
              {new Date(person.last_contact_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  )
}
