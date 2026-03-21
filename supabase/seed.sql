-- =====================================================
-- SabiOS Dev Seed Data
-- Run this after all migrations to populate test data
-- =====================================================

-- NOTE: Replace 'TEST_USER_ID' with an actual auth.users UUID after signing in

-- Insert test user (if not using OAuth for dev)
-- INSERT INTO users (id, email, name, plan, streak_count, onboarding_complete)
-- VALUES ('TEST_USER_ID', 'dev@sabios.ng', 'Test User', 'pro', 7, true);

-- Core profile
-- INSERT INTO core_profiles (user_id, age_range, location, life_stage, communication_style, primary_goal)
-- VALUES ('TEST_USER_ID', '25-30', 'Lagos, Nigeria', 'early_career', 'direct', 'Build a startup while staying healthy');

-- Working memory
-- INSERT INTO working_memory (user_id, emotional_baseline, week_priorities, yesterday_summary)
-- VALUES ('TEST_USER_ID', 'focused', '["ship v1","exercise 3x","read 30 min"]', 'Had a productive day. Finished the landing page and went for a run.');

-- Sample people
-- INSERT INTO people (user_id, name, relationship_type, relationship_depth, notes)
-- VALUES 
--   ('TEST_USER_ID', 'Adaeze', 'partner', 'deep', 'Very supportive, likes outdoor activities'),
--   ('TEST_USER_ID', 'Chinedu', 'cofounder', 'close', 'Technical cofounder, handles backend'),
--   ('TEST_USER_ID', 'Mama', 'parent', 'deep', 'Calls every Sunday evening');

-- Sample tasks
-- INSERT INTO tasks (user_id, task, urgency, status)
-- VALUES
--   ('TEST_USER_ID', 'Review PR from Chinedu', 'high', 'open'),
--   ('TEST_USER_ID', 'Buy birthday gift for Adaeze', 'medium', 'open'),
--   ('TEST_USER_ID', 'Schedule dentist appointment', 'low', 'open');

-- Sample episodic memories
-- INSERT INTO episodic_memory (user_id, content, category, importance)
-- VALUES
--   ('TEST_USER_ID', 'User prefers morning workouts before 7am', 'health', 3),
--   ('TEST_USER_ID', 'Adaeze birthday is March 28', 'relationships', 3),
--   ('TEST_USER_ID', 'User gets anxious about money on Sundays', 'emotional', 2);

-- Sample life areas
-- INSERT INTO life_areas (user_id, name, category)
-- VALUES
--   ('TEST_USER_ID', 'Startup', 'work'),
--   ('TEST_USER_ID', 'Health', 'personal'),
--   ('TEST_USER_ID', 'Relationship', 'personal');
