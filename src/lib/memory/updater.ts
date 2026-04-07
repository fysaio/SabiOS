import { createClient } from '@supabase/supabase-js'
import { ExtractionOutput } from '@/types/extraction'

/**
 * Uses service role client because this runs from background extraction
 * calls that have no cookie context.
 */
function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function updateMemory(userId: string, extraction: ExtractionOutput, userMessage: string = '') {
  const supabase = getServiceClient()
  const promises = []

  // 1. People Mentions -> PEOPLE table (upsert by name to avoid duplicates)
  if (extraction.people_mentioned && extraction.people_mentioned.length > 0) {
    for (const p of extraction.people_mentioned) {
      if (p.confidence === 'low') continue // Skip low-confidence extractions
      
      // Check if person already exists
      const { data: existing } = await supabase
        .from('people')
        .select('id')
        .eq('user_id', userId)
        .eq('name', p.name)
        .maybeSingle()

      if (existing) {
        promises.push(
          supabase.from('people').update({
            relationship_type: p.relationship,
            notes: p.context,
            last_contact_date: new Date().toISOString()
          }).eq('id', existing.id)
        )
      } else {
        promises.push(
          supabase.from('people').insert({
            user_id: userId,
            name: p.name,
            relationship_type: p.relationship,
            relationship_depth: 'mentioned',
            notes: p.context,
            last_contact_date: new Date().toISOString()
          })
        )
      }
    }
  }

  // After processing all people_mentioned from extraction:
  const contactLogBatch1: Array<{ user_id: string; person_id: string; type: string; note: string | null }> = []
  for (const person of extraction.people_mentioned ?? []) {
    const p = person as { contacted?: boolean; contact_type?: string; name?: string; context?: string };
    if (p.contacted && p.contact_type && p.name) {
      const { data: pData } = await supabase
        .from('people').select('id')
        .eq('user_id', userId)
        .ilike('name', `%${p.name}%`)
        .maybeSingle()

      if (pData) {
        contactLogBatch1.push({
          user_id: userId,
          person_id: pData.id,
          type: p.contact_type,
          note: p.context ?? null,
        })
        promises.push(
          supabase.from('people').update({
            last_contact_date: new Date().toISOString().split('T')[0],
            pending_action: null,
          }).eq('id', pData.id)
        )
      }
    }
  }
  if (contactLogBatch1.length > 0) {
    promises.push(supabase.from('contact_log').insert(contactLogBatch1))
  }

  // 2. Tasks Identified -> TASKS table
  if (extraction.tasks_identified && extraction.tasks_identified.length > 0) {
    for (const t of extraction.tasks_identified) {
      if (t.confidence === 'low') continue
      promises.push(
        supabase.from('tasks').insert({
          user_id: userId,
          task: t.task,
          urgency: t.urgency,
          owner: t.owner === 'user' ? 'user' : t.owner_name,
          deadline: t.deadline_raw || null,
          status: 'open'
        })
      )
    }
  }

  // After processing tasks, add this block to detect contact events
  const contactPatterns = [
    { pattern: /(?:called|rang|phoned)\s+([A-Z][a-z]+)/g,          type: 'call'    as const },
    { pattern: /(?:messaged|texted|whatsapped)\s+([A-Z][a-z]+)/g,  type: 'message' as const },
    { pattern: /(?:met|saw|spoke to|talked to)\s+([A-Z][a-z]+)/g,  type: 'met'     as const },
  ]

  const contactLogBatch2: Array<{ user_id: string; person_id: string; type: string; note: string }> = []
  for (const { pattern, type } of contactPatterns) {
    let match
    const msgCopy = userMessage // reset lastIndex each time
    while ((match = pattern.exec(msgCopy)) !== null) {
      const personName = match[1]

      const { data: personMatch } = await supabase
        .from('people').select('id')
        .eq('user_id', userId)
        .ilike('name', `%${personName}%`)
        .maybeSingle()

      if (personMatch) {
        promises.push(
          supabase.from('people').update({
            last_contact_date: new Date().toISOString().split('T')[0],
            pending_action: null,
          }).eq('id', personMatch.id)
        )

        contactLogBatch2.push({
          user_id: userId,
          person_id: personMatch.id,
          type,
          note: 'Logged from conversation',
        })
      }
    }
  }
  if (contactLogBatch2.length > 0) {
    promises.push(supabase.from('contact_log').insert(contactLogBatch2))
  }

  // 3. Facts Learned -> EPISODIC_MEMORY table
  if (extraction.facts_learned && extraction.facts_learned.length > 0) {
    for (const f of extraction.facts_learned) {
      if (f.confidence === 'low') continue
      promises.push(
        supabase.from('episodic_memory').insert({
          user_id: userId,
          content: f.fact,
          category: f.category,
          importance: f.confidence === 'high' ? 3 : f.confidence === 'medium' ? 2 : 1
        })
      )
    }
  }

  // 4. Commitments -> TASKS table (as tasks with owner being the other person)
  if (extraction.commitments_made && extraction.commitments_made.length > 0) {
    const commitmentsBatch: Array<{ user_id: string; task: string; urgency: string; owner: string; deadline: string | null; status: string }> = []
    for (const c of extraction.commitments_made) {
      if (c.confidence === 'low') continue
      commitmentsBatch.push({
        user_id: userId,
        task: c.commitment,
        urgency: 'medium',
        owner: c.to_whom,
        deadline: c.by_when_raw || null,
        status: 'open'
      })
    }
    if (commitmentsBatch.length > 0) {
      promises.push(supabase.from('tasks').insert(commitmentsBatch))
    }
  }

  // 5. Pending Facts -> PENDING_FACTS table
  if (extraction.pending_facts && extraction.pending_facts.length > 0) {
    const pendingFactsBatch = extraction.pending_facts.map(pf => ({
      user_id: userId,
      fact: pf.fact,
      what_is_unclear: pf.what_is_unclear,
      suggested_question: pf.suggested_question,
    }))
    if (pendingFactsBatch.length > 0) {
      promises.push(supabase.from('pending_facts').insert(pendingFactsBatch))
    }
  }

  // 6. Emotional Signal -> working_memory
  if (extraction.emotional_signal && extraction.emotional_signal.confidence !== 'low') {
    promises.push(
      supabase.from('working_memory').update({
        emotional_baseline: extraction.emotional_signal.signal,
        updated_at: new Date().toISOString()
      }).eq('user_id', userId)
    )
  }

  // 7. Life Areas -> life_areas table
  if (extraction.life_areas_mentioned && extraction.life_areas_mentioned.length > 0) {
    const existingAreasResponses = await Promise.all(
      extraction.life_areas_mentioned.map(area =>
        supabase
          .from('life_areas')
          .select('id, name')
          .eq('user_id', userId)
          .eq('name', area)
          .maybeSingle()
      )
    )

    const existingNames = new Set(
      existingAreasResponses
        .map(r => r.data?.name)
        .filter(Boolean)
    )

    const newAreasBatch = extraction.life_areas_mentioned
      .filter(area => !existingNames.has(area))
      .map(area => ({
        user_id: userId,
        name: area,
        category: 'auto-detected'
      }))

    if (newAreasBatch.length > 0) {
      promises.push(supabase.from('life_areas').insert(newAreasBatch))
    }
  }

  const results = await Promise.allSettled(promises)
  const failures = results.filter(r => r.status === 'rejected')
  if (failures.length > 0) {
    console.error(`[updateMemory] ${failures.length}/${results.length} writes failed:`, failures)
  } else {
    console.log(`[updateMemory] ${results.length} writes succeeded for user ${userId}`)
  }
}
