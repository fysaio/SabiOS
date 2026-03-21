-- 1. Enable pgvector
create extension if not exists vector;

-- 1. USERS
create table if not exists users (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text,
  plan text default 'free',
  streak_count int default 0,
  streak_last_date timestamp with time zone,
  people_limit int default 5,
  habits_limit int default 1,
  memory_depth_days int default 30,
  push_subscription jsonb,
  onboarding_complete boolean default false,
  created_at timestamp with time zone default now()
);
alter table users enable row level security;
create policy "Users can view own data" on users for select using (auth.uid() = id);
create policy "Users can update own data" on users for update using (auth.uid() = id);

-- 2. CORE_PROFILES (Layer 1 Memory)
create table if not exists core_profiles (
  user_id uuid primary key references users(id) on delete cascade,
  age_range text,
  location text,
  life_stage text,
  communication_style text,
  planning_style text,
  morning_style text,
  vulnerability_window text,
  primary_pain_point text,
  primary_goal text,
  has_spiritual_life boolean default false,
  spiritual_notes text,
  onboarding_summary text,
  updated_at timestamp with time zone default now()
);
alter table core_profiles enable row level security;
create policy "Users can view own core_profile" on core_profiles for select using (auth.uid() = user_id);
create policy "Users can update own core_profile" on core_profiles for update using (auth.uid() = user_id);

-- 3. LIFE_AREAS
create table if not exists life_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  category text,
  time_weight text,
  created_at timestamp with time zone default now()
);
alter table life_areas enable row level security;
create policy "Users can view own life_areas" on life_areas for all using (auth.uid() = user_id);

-- 4. PEOPLE
create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  relationship_type text,
  relationship_depth text,
  last_contact_date timestamp with time zone,
  pending_action text,
  notes text,
  created_at timestamp with time zone default now()
);
alter table people enable row level security;
create policy "Users can view own people" on people for all using (auth.uid() = user_id);

-- Trigger to enforce limit
create or replace function check_people_limit() returns trigger as $$
declare
  current_count int;
  max_limit int;
begin
  select count(*) into current_count from people where user_id = new.user_id;
  select people_limit into max_limit from users where id = new.user_id;
  if current_count >= max_limit then
    raise exception 'People tracking limit reached for current plan';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger enforce_people_limit
before insert on people
for each row execute function check_people_limit();

-- 5. WORKING_MEMORY (Layer 2)
create table if not exists working_memory (
  user_id uuid primary key references users(id) on delete cascade,
  open_tasks jsonb default '[]'::jsonb,
  open_followups jsonb default '[]'::jsonb,
  week_priorities jsonb default '[]'::jsonb,
  yesterday_summary text,
  carried_items jsonb default '[]'::jsonb,
  emotional_baseline text default 'neutral',
  active_habits jsonb default '[]'::jsonb,
  todays_reminders jsonb default '[]'::jsonb,
  updated_at timestamp with time zone default now()
);
alter table working_memory enable row level security;
create policy "Users can view own working_memory" on working_memory for all using (auth.uid() = user_id);

-- 6. TASKS
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  task text not null,
  urgency text,
  deadline timestamp with time zone,
  owner text,
  status text default 'open',
  created_at timestamp with time zone default now()
);
alter table tasks enable row level security;
create policy "Users can own tasks" on tasks for all using (auth.uid() = user_id);

-- 7. CONVERSATIONS
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  date date not null default current_date,
  created_at timestamp with time zone default now(),
  unique(user_id, date)
);
alter table conversations enable row level security;
create policy "Users can own conversations" on conversations for all using (auth.uid() = user_id);

-- 8. MESSAGES
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  role text not null,
  content text not null,
  component_type text,
  component_data jsonb,
  created_at timestamp with time zone default now()
);
alter table messages enable row level security;
create policy "Users can view messages inside own conversation" on messages for select using (
  exists (select 1 from conversations where id = messages.conversation_id and user_id = auth.uid())
);
create policy "Users can insert messages inside own conversation" on messages for insert with check (
  exists (select 1 from conversations where id = messages.conversation_id and user_id = auth.uid())
);

-- 9. EPISODIC_MEMORY (Layer 3)
create table if not exists episodic_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  content text not null,
  category text,
  importance int default 1,
  embedding vector(768),
  created_at timestamp with time zone default now()
);
alter table episodic_memory enable row level security;
create policy "Users can own episodic_memory" on episodic_memory for all using (auth.uid() = user_id);
create index on episodic_memory using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- 10. PENDING_FACTS
create table if not exists pending_facts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  fact text not null,
  what_is_unclear text,
  suggested_question text,
  created_at timestamp with time zone default now()
);
alter table pending_facts enable row level security;
create policy "Users can own pending_facts" on pending_facts for all using (auth.uid() = user_id);

-- 11. MEMORY_SUMMARIES
create table if not exists memory_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  period text not null,
  summary_text text not null,
  created_at timestamp with time zone default now()
);
alter table memory_summaries enable row level security;
create policy "Users can own memory_summaries" on memory_summaries for all using (auth.uid() = user_id);

-- 12. FOCUS_SESSIONS
create table if not exists focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  duration_minutes int not null,
  completed_at timestamp with time zone default now()
);
alter table focus_sessions enable row level security;
create policy "Users can own focus_sessions" on focus_sessions for all using (auth.uid() = user_id);

-- 13. REMINDERS
create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  action text not null,
  time_reference text not null,
  calendar_confirmed boolean default false,
  created_at timestamp with time zone default now()
);
alter table reminders enable row level security;
create policy "Users can own reminders" on reminders for all using (auth.uid() = user_id);

-- 14. NOTIFICATION_LOG
create table if not exists notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type text not null,
  sent_at timestamp with time zone default now()
);
alter table notification_log enable row level security;
create policy "Users can own notification_log" on notification_log for all using (auth.uid() = user_id);

-- RPC for init user setup
create or replace function initialise_new_user(
  p_user_id uuid,
  p_email text,
  p_name text default null
) returns void as $$
begin
  insert into users (id, email, name) values (p_user_id, p_email, p_name) on conflict (id) do nothing;
  insert into core_profiles (user_id) values (p_user_id) on conflict (user_id) do nothing;
  insert into working_memory (user_id) values (p_user_id) on conflict (user_id) do nothing;
  insert into conversations (user_id) values (p_user_id) on conflict (user_id, date) do nothing;
end;
$$ language plpgsql security definer;
