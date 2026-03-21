import { z } from 'zod'

/**
 * Zod schema for the extraction call output.
 * Matches the ExtractionOutput TypeScript interface.
 */
export const extractionSchema = z.object({
  people_mentioned: z.array(z.object({
    name: z.string(),
    relationship: z.string(),
    context: z.string(),
    confidence: z.enum(['high', 'medium', 'low'])
  })).optional().default([]),

  unnamed_relationships: z.array(z.object({
    role: z.string(),
    context: z.string(),
    confidence: z.enum(['high', 'medium', 'low'])
  })).optional().default([]),

  tasks_identified: z.array(z.object({
    task: z.string(),
    urgency: z.enum(['high', 'medium', 'low']),
    deadline_raw: z.string().nullable(),
    owner: z.enum(['user', 'other']),
    owner_name: z.string(),
    confidence: z.enum(['high', 'medium', 'low'])
  })).optional().default([]),

  facts_learned: z.array(z.object({
    fact: z.string(),
    category: z.string(),
    source: z.enum(['explicit', 'inferred']),
    confidence: z.enum(['high', 'medium', 'low'])
  })).optional().default([]),

  commitments_made: z.array(z.object({
    commitment: z.string(),
    to_whom: z.string(),
    by_when_raw: z.string().nullable(),
    confidence: z.enum(['high', 'medium', 'low'])
  })).optional().default([]),

  life_update_detected: z.object({
    detected: z.boolean(),
    description: z.string().optional(),
    confidence: z.enum(['high', 'medium', 'low']).optional()
  }).optional(),

  emotional_signal: z.object({
    signal: z.string(),
    basis: z.string(),
    confidence: z.enum(['high', 'medium', 'low'])
  }).optional(),

  life_areas_mentioned: z.array(z.string()).optional().default([]),

  needs_clarification: z.object({
    detected: z.boolean(),
    what_is_unclear: z.string().optional()
  }).optional(),

  pending_facts: z.array(z.object({
    fact: z.string(),
    what_is_unclear: z.string(),
    suggested_question: z.string()
  })).optional().default([]),

  overall_confidence: z.enum(['high', 'medium', 'low'])
})

export type ValidatedExtraction = z.infer<typeof extractionSchema>
