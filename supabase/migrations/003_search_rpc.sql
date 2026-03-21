-- =====================================================
-- SabiOS Migration 003: Semantic Search RPC
-- Run this AFTER 002_wrap_focus_crons.sql
-- =====================================================

-- Create the search_memories function for pgvector semantic search
CREATE OR REPLACE FUNCTION search_memories(
  query_embedding vector(768),
  p_user_id uuid,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  content text,
  category text,
  importance int,
  similarity float
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    em.content,
    em.category,
    em.importance,
    1 - (em.embedding <=> query_embedding) AS similarity
  FROM episodic_memory em
  WHERE em.user_id = p_user_id
    AND em.embedding IS NOT NULL
  ORDER BY em.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
