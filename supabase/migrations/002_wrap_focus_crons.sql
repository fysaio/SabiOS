-- =====================================================
-- SabiOS Migration 002: Evening Wrap + Focus + Crons
-- Run this AFTER 001_initial.sql
-- =====================================================

-- 1. Add wrap_completed to conversations
ALTER TABLE conversations 
  ADD COLUMN IF NOT EXISTS wrap_completed boolean DEFAULT false;

-- 2. Add focus_sessions_today to users  
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS focus_sessions_today int DEFAULT 0;

-- 3. Add streak column if not exists (should already exist as streak_count but adding alias safety)
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS streak int DEFAULT 0;

-- 4. Add done_at to tasks for evening wrap queries
ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS done_at timestamp with time zone;

-- 5. Restructure focus_sessions with proper fields
ALTER TABLE focus_sessions 
  ADD COLUMN IF NOT EXISTS duration_actual int,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'completed',
  ADD COLUMN IF NOT EXISTS task_id uuid REFERENCES tasks(id) ON DELETE SET NULL;

-- 6. update_streak RPC function
CREATE OR REPLACE FUNCTION update_streak(p_user_id uuid) 
RETURNS void AS $$
DECLARE
  last_date date;
  current_streak int;
BEGIN
  SELECT streak_last_date::date, streak_count 
  INTO last_date, current_streak 
  FROM users WHERE id = p_user_id;

  IF last_date = CURRENT_DATE THEN
    -- Already counted today, no-op
    RETURN;
  ELSIF last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    -- Consecutive day, increment
    UPDATE users 
    SET streak_count = current_streak + 1, 
        streak = current_streak + 1,
        streak_last_date = now()
    WHERE id = p_user_id;
  ELSE
    -- Streak broken, reset to 1
    UPDATE users 
    SET streak_count = 1, 
        streak = 1,
        streak_last_date = now()
    WHERE id = p_user_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
