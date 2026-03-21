'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  DndContext, closestCenter,
  PointerSensor, TouchSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, verticalListSortingStrategy,
  useSortable, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const RANK_COLORS = ['var(--tc)', 'var(--bl)', 'var(--mid)', 'var(--st)', 'var(--st)']

function RankItem({ id, rank, label }: { id: string; rank: number; label: string }) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        display: 'flex', alignItems: 'center', gap: 13,
        background: isDragging ? 'var(--tc-l)' : 'var(--ww)',
        border: `1.5px solid ${isDragging ? 'var(--tc-m)' : 'var(--bd)'}`,
        borderRadius: 13,
        padding: '13px 14px',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.9 : 1,
        boxShadow: isDragging ? '0 10px 28px rgba(26,22,16,.14)' : '0 1px 3px rgba(26,22,16,.04)',
        transition: isDragging ? 'none' : 'all 0.15s ease',
        userSelect: 'none',
      }}
      {...attributes}
      {...listeners}
    >
      <div style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0,
        background: RANK_COLORS[rank - 1] ?? 'var(--st)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'DM Mono, monospace',
        fontSize: 11, fontWeight: 500, color: 'white',
        transition: 'background 0.25s',
      }}>
        {rank}
      </div>

      <span style={{
        fontSize: 14, fontWeight: 500, color: 'var(--ch)', flex: 1, lineHeight: 1.4,
      }}>
        {label}
      </span>

      <span style={{ fontSize: 16, color: 'var(--st)', letterSpacing: '1px', opacity: 0.6 }}>
        ⋮⋮
      </span>
    </div>
  )
}

interface RankChoiceProps {
  items: string[]
  onSubmit: (ranked: string[]) => void
  instruction?: string
  submitLabel?: string
}

export function RankChoice({
  items,
  onSubmit,
  instruction = 'Most important at the top — drag to reorder',
  submitLabel = 'Lock in priorities →',
}: RankChoiceProps) {
  const [ordered, setOrdered] = useState(
    items.map((item, i) => ({ id: `rank-${i}`, label: item }))
  )

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 80, tolerance: 8 },
    })
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    setOrdered(prev => {
      const from = prev.findIndex(i => i.id === active.id)
      const to   = prev.findIndex(i => i.id === over.id)
      return arrayMove(prev, from, to)
    })
  }

  return (
    <div>
      <p style={{
        fontSize: 11, color: 'var(--st)',
        fontWeight: 500, marginBottom: 13, letterSpacing: '0.2px',
      }}>
        {instruction}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={ordered.map(i => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {ordered.map((item, idx) => (
              <RankItem key={item.id} id={item.id} rank={idx + 1} label={item.label} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={() => onSubmit(ordered.map(i => i.label))}
        style={{
          width: '100%',
          background: 'var(--green)',
          color: 'white',
          fontFamily: 'Outfit, sans-serif',
          fontSize: 15, fontWeight: 700,
          border: 'none', borderRadius: 14,
          padding: '15px',
          cursor: 'pointer',
          boxShadow: '0 4px 18px rgba(45,122,79,.28)',
        }}
      >
        {submitLabel}
      </motion.button>
    </div>
  )
}
