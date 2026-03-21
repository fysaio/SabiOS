import { streamText } from 'ai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createVertex } from '@ai-sdk/google-vertex'

export const getGeminiModel = () => {
  if (process.env.GOOGLE_VERTEX_PROJECT) {
    const vertex = createVertex({
      project: process.env.GOOGLE_VERTEX_PROJECT,
      location: process.env.GOOGLE_VERTEX_LOCATION || 'us-central1'
    })
    return vertex('gemini-2.5-flash')
  }
  return createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_AI_API_KEY || '' })('gemini-2.5-flash')
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function chatStream(promptContext: string, messages: any[]) {
  const result = await streamText({
    model: getGeminiModel(), 
    system: promptContext,
    messages: messages,
  })
  return result.toTextStreamResponse()
}
