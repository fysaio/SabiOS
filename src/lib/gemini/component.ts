import { generateObject } from 'ai'
import { getGeminiModel } from './conversation'
import { componentDecisionSchema } from '@/lib/validation/component'
import { COMPONENT_SYSTEM_PROMPT } from '@/lib/prompts/component'

/**
 * Run the component decision call.
 * Takes the user message, Sabi response, and extraction results 
 * to decide which UI component to render.
 */
export async function runComponentDecision(input: {
  message: string
  sabiResponse: string
  extraction: Record<string, unknown>
  userId: string
}) {
  const { object } = await generateObject({
    model: getGeminiModel(),
    system: COMPONENT_SYSTEM_PROMPT,
    prompt: `Given this exchange, what component should I render?

USER MESSAGE: "${input.message}"
SABI RESPONSE: "${input.sabiResponse}"
EXTRACTION: ${JSON.stringify(input.extraction)}`,
    schema: componentDecisionSchema,
  })

  return object
}
