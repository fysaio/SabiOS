export interface ExtractionOutput {
  people_mentioned: Array<{ name: string; relationship: string; context: string; confidence: string }>
  unnamed_relationships: Array<{ role: string; context: string; confidence: string }>
  tasks_identified: Array<{ task: string; urgency: string; deadline_raw: string; owner: string; owner_name: string; confidence: string }>
  facts_learned: Array<{ fact: string; category: string; source: string; confidence: string }>
  commitments_made: Array<{ commitment: string; to_whom: string; by_when_raw: string; confidence: string }>
  life_update_detected: { detected: boolean; description?: string; confidence?: string }
  emotional_signal: { signal: string; basis: string; confidence: string }
  life_areas_mentioned: Array<string>
  needs_clarification: { detected: boolean; what_is_unclear?: string }
  pending_facts: Array<{ fact: string; what_is_unclear: string; suggested_question: string }>
  overall_confidence: 'high' | 'medium' | 'low'
}
