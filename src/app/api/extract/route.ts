export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { generateObject } from 'ai'
import { EXTRACTION_SYSTEM_PROMPT } from '@/lib/prompts/extraction'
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
      system: EXTRACTION_SYSTEM_PROMPT,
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
    await updateMemory(userId, object as ExtractionOutput, message)

    // Resilient detection for filled categories
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const [profileRes, wmRes] = await Promise.all([
      supabase.from('core_profiles').select('*').eq('user_id', userId).single(),
      supabase.from('working_memory').select('*').eq('user_id', userId).single()
    ])

    const filledCategories = detectFilledCategories(object as ExtractionOutput, profileRes.data || null, wmRes.data || null)

    return NextResponse.json({ success: true, extraction: object, filledCategories })
  } catch (error: unknown) {
    console.error("Extraction error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

interface CoreProfileData {
  preferred_name?: string;
  life_stage?: string;
  primary_goal?: string;
  primary_pain_point?: string;
  morning_style?: string;
  people_limit?: number;
}

interface WorkingMemoryData {
  active_habits?: string[];
}

function detectFilledCategories(
  extraction: ExtractionOutput,
  existingProfile: CoreProfileData | null,
  workingMemory: WorkingMemoryData | null
): string[] {
  const filled: string[] = []

  if (existingProfile?.preferred_name || extraction.facts_learned?.some(f => f.category === 'personal' && f.fact.toLowerCase().includes('name'))) {
    filled.push('name')
  }
  if (existingProfile?.life_stage || extraction.facts_learned?.some(f => f.category === 'personal')) {
    filled.push('life_stage')
  }
  if ((extraction.life_areas_mentioned?.length ?? 0) > 0) {
    filled.push('primary_areas')
  }
  if ((extraction.people_mentioned?.length ?? 0) > 0) {
    filled.push('key_people')
  }
  // User explicitly asked to check working_memory.active_habits
  if (existingProfile?.morning_style || (workingMemory?.active_habits?.length ?? 0) > 0) {
    filled.push('morning_style')
    filled.push('daily_rhythm')
  }
  if (existingProfile?.primary_goal || extraction.facts_learned?.some(f => f.fact.toLowerCase().includes('goal'))) {
    filled.push('primary_goal')
  }
  if (existingProfile?.primary_pain_point || extraction.facts_learned?.some(f => f.fact.toLowerCase().includes('slip') || f.fact.toLowerCase().includes('struggle'))) {
    filled.push('primary_pain')
  }

  return filled
}
