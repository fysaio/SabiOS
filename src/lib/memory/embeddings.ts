import { createClient } from '@supabase/supabase-js'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createVertex } from '@ai-sdk/google-vertex'
import { embed } from 'ai'

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Get a Gemini embedding model (not a language model).
 */
function getEmbeddingModel() {
  if (process.env.GOOGLE_VERTEX_PROJECT) {
    const vertex = createVertex({
      project: process.env.GOOGLE_VERTEX_PROJECT,
      location: process.env.GOOGLE_VERTEX_LOCATION || 'us-central1'
    })
    return vertex.embeddingModel('text-embedding-004')
  }
  const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_AI_API_KEY || '' })
  return google.embeddingModel('text-embedding-004')
}

/**
 * Generate text embeddings using Gemini's embedding model.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: getEmbeddingModel(),
    value: text
  })
  return embedding
}

/**
 * Store a memory with its embedding vector for semantic search.
 */
export async function storeMemoryWithEmbedding(
  userId: string,
  content: string,
  category: string,
  importance: number = 1
) {
  const supabase = getServiceClient()
  
  try {
    const embedding = await generateEmbedding(content)
    
    const { error } = await supabase
      .from('episodic_memory')
      .insert({
        user_id: userId,
        content,
        category,
        importance,
        embedding
      })

    if (error) {
      console.error('[embeddings] Insert error:', error)
      // Fallback: insert without embedding
      await supabase.from('episodic_memory').insert({
        user_id: userId,
        content,
        category,
        importance
      })
    }
  } catch (err) {
    console.error('[embeddings] Embedding generation failed, storing without vector:', err)
    // Fallback: store without embedding
    await supabase.from('episodic_memory').insert({
      user_id: userId,
      content,
      category,
      importance
    })
  }
}

/**
 * Search episodic memory using vector similarity.
 */
export async function searchMemory(
  userId: string,
  query: string,
  limit: number = 5
): Promise<Array<{ content: string; category: string; importance: number; similarity: number }>> {
  const supabase = getServiceClient()
  
  try {
    const queryEmbedding = await generateEmbedding(query)
    
    // pgvector cosine similarity search using RPC
    const { data, error } = await supabase.rpc('search_memories', {
      query_embedding: queryEmbedding,
      p_user_id: userId,
      match_count: limit
    })

    if (error) {
      console.error('[embeddings] Search RPC error:', error)
      // Fallback: text search
      return textFallbackSearch(supabase, userId, query, limit)
    }

    return data || []
  } catch (err) {
    console.error('[embeddings] Vector search failed, falling back to text:', err)
    const supabaseClient = getServiceClient()
    return textFallbackSearch(supabaseClient, userId, query, limit)
  }
}

async function textFallbackSearch(supabase: ReturnType<typeof getServiceClient>, userId: string, query: string, limit: number) {
  const { data } = await supabase
    .from('episodic_memory')
    .select('content, category, importance')
    .eq('user_id', userId)
    .ilike('content', `%${query}%`)
    .order('importance', { ascending: false })
    .limit(limit)

  return (data || []).map((d: { content: string; category: string; importance: number }) => ({ ...d, similarity: 0.5 }))
}
