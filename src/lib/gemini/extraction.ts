import { generateObject } from 'ai'
import { getGeminiModel } from './conversation'
import { extractionSchema } from '@/lib/validation/extraction'
import { extractionPrompt } from '@/lib/prompts/extraction'

/**
 * Run the extraction call on a user message.
 * Returns structured JSON matching the ExtractionOutput interface.
 */
export async function runExtraction(message: string) {
  const { object } = await generateObject({
    model: getGeminiModel(),
    system: extractionPrompt,
    prompt: `Extract facts from this user message: "${message}"`,
    schema: extractionSchema,
  })

  return object
}
