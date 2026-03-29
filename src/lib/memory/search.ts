import { searchMemory } from './embeddings'

/**
 * Search episodic memory using vector similarity.
 */
export async function searchEpisodicMemory(
  userId: string,
  query: string,
  limit: number = 5
) {
  return searchMemory(userId, query, limit)
}
