/**
 * Anti-Hallucination Runtime Validation Layer
 * 
 * Runs after every AI response BEFORE it hits the user.
 * Validates claims against actual memory and conversation history.
 * 
 * Critical flags → regenerate with correction injected into prompt
 * Medium flags → log, allow through
 */

import { MemoryPackage } from '@/types/memory'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ValidationResult {
  valid: boolean
  flags: string[]
  cleaned: string
}

/**
 * Extract all quoted names from a text string that appear in a person-reference context
 */
function extractNames(text: string): string[] {
  const namePattern = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/g
  
  const neverNames = new Set([
    'The', 'This', 'That', 'What', 'When', 'Where', 'How', 'Why', 
    'Hello', 'Hey', 'Morning', 'Evening', 'Today', 'Tomorrow', 'Yesterday', 
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December', 
    'Sabi', 'SabiOS', 'Sabios', 'Theraptly', 'Vertex', 'Supabase', 'Vercel', 'Next', 'React',
    'Google', 'Apple', 'Microsoft', 'Notion', 'Slack', 'Zoom', 'Paystack',
    'I', 'He', 'She', 'It', 'We', 'They', 'A', 'An', 'And', 'But', 'Or', 'For', 'Nor', 'Yet', 'So',
    'Yes', 'No', 'Okay', 'Ok',
    'After', 'Before', 'Which', 'Then', 'Because', 'Since', 'While', 'Although', 
    'Once', 'Until', 'Though', 'Unless', 'Except', 'Beyond', 'Within', 'Without', 
    'Between', 'Among', 'Against'
  ])

  const precedingKeywords = new Set([
    'told', 'asked', 'called', 'messaged', 'update', 'updated', 
    'with', 'from', 'for', 'to', 'about', 'met', 'saw', 'contact', 'contacted',
    'hi', 'hello', 'hey', 'dear', 'and'
  ])

  const extractedNames = new Set<string>()
  let match
  
  while ((match = namePattern.exec(text)) !== null) {
    const name = match[1]
    
    // Check if blacklisted
    const firstWord = name.split(' ')[0]
    if (neverNames.has(name) || neverNames.has(firstWord)) continue

    const textBefore = text.slice(0, match.index).trim()
    const lastWordMatch = textBefore.match(/\b([a-zA-Z]+)[\s,:]*$/)
    
    // If it's at the very beginning of the string, or right after punctuation
    if (!lastWordMatch) {
      extractedNames.add(name)
      continue
    }

    const prevWord = lastWordMatch[1].toLowerCase()
    
    // Only extract if preceded by a known person-action keyword or it looks likely it's a list continuing
    if (precedingKeywords.has(prevWord)) {
      extractedNames.add(name)
    } else if (textBefore.match(/,\s*(?:and\s*)?$/i)) {
      // "with John, Mary, and Steve" - comma sequences
      extractedNames.add(name)
    }
  }
  
  return Array.from(extractedNames)
}

/**
 * Extract time references from text
 */
function extractTimeRefs(text: string): string[] {
  const timePattern = /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|AM|PM)?|noon|midnight|morning|afternoon|evening)\b/g
  return (text.match(timePattern) || []).map(t => t.toLowerCase())
}

/**
 * Check for "you mentioned" or "you said" claims
 */
function extractUserClaims(text: string): string[] {
  const claimPatterns = [
    /you (?:mentioned|said|told me|brought up|talked about) (?:that )?(.+?)(?:\.|,|!|\?|$)/gi,
    /(?:as|like) you (?:mentioned|said|noted) (?:earlier|before|yesterday)?[,]?\s*(.+?)(?:\.|,|!|\?|$)/gi,
    /remember when you (?:said|mentioned|told me) (.+?)(?:\.|,|!|\?|$)/gi,
  ]
  
  const claims: string[] = []
  for (const pattern of claimPatterns) {
    let match
    while ((match = pattern.exec(text)) !== null) {
      claims.push(match[1].trim())
    }
  }
  return claims
}

export async function validateResponse(
  response: string,
  memoryPackage: MemoryPackage,
  conversationHistory: Message[]
): Promise<ValidationResult> {
  const flags: string[] = []

  // ──────────────────────────────────────────────
  // Check 1: Names mentioned vs names in memory
  // ──────────────────────────────────────────────
  const namesInResponse = extractNames(response)
  const knownNames = new Set([
    memoryPackage.user.name,
    ...memoryPackage.people.map(p => p.name),
  ])

  for (const name of namesInResponse) {
    if (!knownNames.has(name)) {
      // Check if the name appears in conversation history (user actually said it)
      const mentionedInHistory = conversationHistory.some(
        m => m.role === 'user' && m.content.includes(name)
      )
      if (!mentionedInHistory) {
        flags.push(`CRITICAL: Referenced unknown person "${name}" — not in memory or conversation history`)
      }
    }
  }

  // ──────────────────────────────────────────────
  // Check 2: "You mentioned" claims vs actual history  
  // ──────────────────────────────────────────────
  const claims = extractUserClaims(response)
  const userMessages = conversationHistory.filter(m => m.role === 'user').map(m => m.content.toLowerCase())

  for (const claim of claims) {
    const claimLower = claim.toLowerCase()
    const foundInHistory = userMessages.some(msg => {
      // Fuzzy match: check if key words from the claim appear in any user message
      const claimWords = claimLower.split(/\s+/).filter(w => w.length > 3)
      const matchCount = claimWords.filter(word => msg.includes(word)).length
      return matchCount >= Math.ceil(claimWords.length * 0.5) // At least 50% of words match
    })

    if (!foundInHistory) {
      flags.push(`CRITICAL: Claimed user said "${claim}" — but this was never said in conversation`)
    }
  }

  // ──────────────────────────────────────────────
  // Check 3: Specific time references vs calendar context
  // ──────────────────────────────────────────────
  const timeRefs = extractTimeRefs(response)
  // If SabiOS references specific times and we have no calendar data loaded, flag it
  if (timeRefs.length > 0) {
    const hasCalendarContext = conversationHistory.some(
      m => m.content.includes('calendar') || m.content.includes('meeting') || m.content.includes('appointment')
    )
    // Only flag if the response makes specific time-based claims without any calendar context
    if (!hasCalendarContext && response.match(/you have .+ at \d/i)) {
      flags.push(`MEDIUM: Referenced specific meeting times without calendar context loaded`)
    }
  }

  // ──────────────────────────────────────────────
  // Determine validity
  // ──────────────────────────────────────────────
  const criticalFlags = flags.filter(f => f.startsWith('CRITICAL'))
  const valid = criticalFlags.length === 0

  // If critical flags exist, strip the problematic claims from the response
  const cleaned = response
  if (!valid) {
    // For each critical flag about unknown names, we can't easily strip them
    // but we log them for the regeneration pass
    console.warn('[HALLUCINATION DETECTOR] Critical flags detected:', criticalFlags)
  }

  // Medium flags get logged but response passes through
  const mediumFlags = flags.filter(f => f.startsWith('MEDIUM'))
  if (mediumFlags.length > 0) {
    console.log('[HALLUCINATION DETECTOR] Medium flags (allowed through):', mediumFlags)
  }

  return { valid, flags, cleaned }
}

/**
 * Generates a correction prompt to inject when regenerating after critical flags
 */
export function buildCorrectionPrompt(flags: string[]): string {
  const corrections = flags
    .filter(f => f.startsWith('CRITICAL'))
    .map(f => `- ${f.replace('CRITICAL: ', '')}`)
    .join('\n')

  return `
IMPORTANT CORRECTION: Your previous response contained factual errors. 
Do NOT make these mistakes again:
${corrections}

Only reference people, events, and conversations that exist in the user's actual memory package or that the user explicitly mentioned in this conversation. 
If you are unsure about something, say "I'm not sure about that" instead of guessing.
`
}
