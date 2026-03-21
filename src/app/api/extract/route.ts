import { NextResponse } from 'next/server'
import { generateObject } from 'ai'
import { extractionPrompt } from '@/lib/prompts/extraction'
import { updateMemory } from '@/lib/memory/updater'
import { z } from 'zod'
import { getGeminiModel } from '@/lib/gemini/conversation'
import { ExtractionOutput } from '@/types/extraction'

export async function POST(req: Request) {
  try {
    const { message, userId } = await req.json()

    // Generate strict JSON via AI SDK
    const { object } = await generateObject({
      model: getGeminiModel(),
      system: extractionPrompt,
      prompt: `Extract facts from this user message: "${message}"`,
      schema: z.object({
        people_mentioned: z.array(z.object({ name: z.string(), relationship: z.string(), context: z.string(), confidence: z.string() })).optional(),
        unnamed_relationships: z.array(z.object({ role: z.string(), context: z.string(), confidence: z.string() })).optional(),
        tasks_identified: z.array(z.object({ task: z.string(), urgency: z.string(), deadline_raw: z.string().nullable(), owner: z.string(), owner_name: z.string(), confidence: z.string() })).optional(),
        facts_learned: z.array(z.object({ fact: z.string(), category: z.string(), source: z.string(), confidence: z.string() })).optional(),
        commitments_made: z.array(z.object({ commitment: z.string(), to_whom: z.string(), by_when_raw: z.string().nullable(), confidence: z.string() })).optional(),
        life_update_detected: z.object({ detected: z.boolean(), description: z.string(), confidence: z.string() }).optional(),
        emotional_signal: z.object({ signal: z.string(), basis: z.string(), confidence: z.string() }).optional(),
        life_areas_mentioned: z.array(z.string()).optional(),
        needs_clarification: z.object({ detected: z.boolean(), what_is_unclear: z.string() }).optional(),
        pending_facts: z.array(z.object({ fact: z.string(), what_is_unclear: z.string(), suggested_question: z.string() })).optional(),
        overall_confidence: z.string()
      }),
    })

    console.log('[BACKEND] 2. Background Extraction completed and DB updated:', object)

    // Write asynchronously to Supabase
    await updateMemory(userId, object as ExtractionOutput)

    return NextResponse.json({ success: true, extraction: object })
  } catch (error: unknown) {
    console.error("Extraction error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
