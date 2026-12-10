-- PrepVela initial schema. Phase 2 core + forward-compatible tables.
-- Conventions: UUID PKs, auth.users FK for student-owned rows, RLS on every table.
-- Never place secrets here. service_role bypasses RLS and is the only writer for
-- platform-owned immutable content.

create extension if not exists pgcrypto;
create extension if not exists vector;

-- ---------- private helpers (not exposed via PostgREST) ----------
create schema if not exists private;

create or replace function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = 'owner'
  );
$$;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','owner')
  );
$$;

create or replace function private.authorize(required_role text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = required_role
  );
$$;

-- ---------- IDENTITY ----------
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  phone text,
  date_of_birth date,
  preferred_language text not null default 'en',
  country text not null default 'IN',
  state text,
  time_zone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  student_id text not null unique,
  current_level text,
  class_year text,
  stream text,
  school text,
  preparation_mode text,
  preparation_start_date date,
  daily_question_target int not null default 20,
  daily_study_minutes int not null default 60,
  created_at timestamptz not null default now()
);

create table public.academic_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  education_level text,
  subjects text[] default '{}',
  board text,
  details jsonb not null default '{}'::jsonb
);

create table public.student_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  theme text not null default 'system',
  language text not null default 'en',
  notifications jsonb not null default '{}'::jsonb,
  activity_thresholds jsonb not null default '{"minQuestions":10,"minStudySeconds":1200,"minTests":0}'::jsonb
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('student','content_reviewer','admin','owner')),
  exam_id uuid,
  granted_by uuid references public.users(id),
  granted_at timestamptz not null default now(),
  unique (user_id, role, exam_id)
);

-- ---------- EXAMINATION REGISTRY ----------
create table public.examinations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category text not null,
  country text not null,
  status text not null default 'draft' check (status in ('draft','pending_approval','active','retired')),
  owner_id uuid references public.users(id),
  created_at timestamptz not null default now()
);

create table public.examination_versions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  version_label text not null,
  status text not null default 'draft' check (status in ('draft','pending_approval','active','retired')),
  is_current boolean not null default false,
  pattern_source text,
  pattern_source_url text,
  notes text,
  approved_by uuid references public.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (exam_id, version_label)
);

create table public.examination_configurations (
  id uuid primary key default gen_random_uuid(),
  exam_version_id uuid not null unique references public.examination_versions(id) on delete cascade,
  mode text not null check (mode in ('omr','cbt')),
  duration_minutes int not null,
  total_questions int not null,
  questions_to_attempt int,
  sections jsonb not null default '[]'::jsonb,
  languages text[] not null default '{}',
  marking_scheme jsonb not null default '{}'::jsonb
);

create table public.examination_eligibility (
  id uuid primary key default gen_random_uuid(),
  exam_version_id uuid not null references public.examination_versions(id) on delete cascade,
  rules jsonb not null default '{}'::jsonb
);

create table public.official_sources (
  id uuid primary key default gen_random_uuid(),
  exam_version_id uuid references public.examination_versions(id) on delete cascade,
  title text not null,
  url text not null,
  source_type text,
  verified_at timestamptz
);

create table public.examination_announcements (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  title text not null,
  body text not null,
  source_url text,
  published_at timestamptz not null default now()
);

-- ---------- CURRICULUM ----------
create table public.syllabus_versions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  label text not null,
  is_current boolean not null default false,
  source_url text,
  created_at timestamptz not null default now(),
  unique (exam_id, label)
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  code text not null,
  name text not null,
  sort_order int not null default 0,
  unique (exam_id, code)
);

create table public.syllabus_units (
  id uuid primary key default gen_random_uuid(),
  syllabus_version_id uuid not null references public.syllabus_versions(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  unique (syllabus_version_id, subject_id, sort_order)
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.syllabus_units(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  name text not null,
  code text,
  ncert_reference text,
  learning_objectives jsonb not null default '[]'::jsonb,
  sort_order int not null default 0
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  unique (chapter_id, name)
);

create table public.subtopics (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  unique (topic_id, name)
);

-- ---------- QUESTION BANK ----------
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id),
  exam_version_id uuid not null references public.examination_versions(id),
  syllabus_version_id uuid references public.syllabus_versions(id),
  subject_id uuid references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  topic_id uuid references public.topics(id),
  question_type text not null default 'mcq',
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  stem text not null,
  content jsonb not null default '{}'::jsonb,
  correct_answer jsonb not null default '{}'::jsonb,
  answer_text text,
  source_type text not null check (source_type in ('official_pyq','expert_authored','ai_generated')),
  verification_status text not null default 'unverified',
  visibility text not null default 'draft' check (visibility in ('draft','validated','approved','published')),
  source_url text,
  source_label text,
  year int,
  paper_code text,
  question_number int,
  dropped boolean not null default false,
  supersedes_id uuid references public.questions(id),
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);
create index questions_filter_idx on public.questions (exam_id, subject_id, chapter_id, topic_id, difficulty, visibility);
create index questions_published_idx on public.questions (exam_id, year desc) where visibility = 'published';
create index questions_stem_idx on public.questions using gin (to_tsvector('english', stem));

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  content text not null,
  is_correct boolean not null default false,
  unique (question_id, label)
);

create table public.question_explanations (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  language text not null default 'en',
  body text not null,
  source_refs jsonb not null default '[]'::jsonb,
  unique (question_id, language)
);

create table public.question_sources (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  source_type text not null,
  url text,
  citation text,
  verified_by uuid references public.users(id),
  verified_at timestamptz
);

create table public.question_tags (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  tag text not null,
  unique (question_id, tag)
);
create index question_tags_tag_idx on public.question_tags (tag);

create table public.question_validation_logs (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  stage text not null,
  result text not null,
  validator_model text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.previous_year_papers (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  subject_id uuid references public.subjects(id),
  year int not null,
  paper_code text,
  source_id uuid references public.official_sources(id),
  total_questions int,
  status text not null default 'draft',
  unique (exam_id, year, paper_code, subject_id)
);

create table public.pyq_questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.previous_year_papers(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  question_number int not null,
  unique (paper_id, question_number)
);

create table public.answer_keys (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.previous_year_papers(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  answer jsonb not null,
  key_stage text not null default 'provisional',
  source_id uuid references public.official_sources(id),
  verified_by uuid references public.users(id),
  unique (paper_id, question_id, key_stage)
);

-- ---------- ASSESSMENT ----------
create table public.tests (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id),
  exam_version_id uuid not null references public.examination_versions(id),
  created_by uuid references public.users(id),
  type text not null,
  title text not null,
  config jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.test_sections (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  name text not null,
  sort_order int not null,
  unique (test_id, sort_order)
);

create table public.test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  section_id uuid references public.test_sections(id),
  sort_order int not null,
  unique (test_id, question_id)
);

create table public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  test_id uuid not null references public.tests(id),
  exam_id uuid not null references public.examinations(id),
  status text not null default 'active' check (status in ('active','submitted','expired','abandoned')),
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  submitted_at timestamptz,
  sync_version int not null default 0,
  local_state jsonb not null default '{}'::jsonb,
  idempotency_key text
);
create index exam_sessions_user_idx on public.exam_sessions (user_id, exam_id, status);

create table public.student_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.exam_sessions(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  selected_answer jsonb not null default '[]'::jsonb,
  time_spent_ms int not null default 0,
  visited boolean not null default false,
  marked_for_review boolean not null default false,
  sync_version int not null default 0,
  updated_at timestamptz not null default now(),
  unique (session_id, question_id)
);

create table public.exam_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.exam_sessions(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  total_score numeric not null,
  max_score numeric not null,
  accuracy numeric not null,
  correct int not null,
  incorrect int not null,
  unanswered int not null,
  positive_marks numeric not null,
  negative_marks numeric not null,
  time_seconds int not null,
  breakdown jsonb not null default '{}'::jsonb,
  calculation_version text not null default 'v1',
  calculated_at timestamptz not null default now()
);
create index exam_results_user_idx on public.exam_results (user_id, exam_id, calculated_at desc);

create table public.test_analytics (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null unique references public.exam_results(id) on delete cascade,
  by_subject jsonb not null default '{}'::jsonb,
  by_chapter jsonb not null default '{}'::jsonb,
  by_topic jsonb not null default '{}'::jsonb,
  by_difficulty jsonb not null default '{}'::jsonb,
  comparison jsonb not null default '{}'::jsonb
);

-- ---------- LEARNING ----------
create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  session_type text not null,
  subject_id uuid references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  topic_id uuid references public.topics(id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds int not null default 0,
  questions_presented int not null default 0,
  questions_attempted int not null default 0,
  correct int not null default 0,
  incorrect int not null default 0,
  status text not null default 'active'
);

create table public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  question_id uuid not null references public.questions(id),
  session_id uuid,
  exam_session_id uuid references public.exam_sessions(id),
  selected_answer jsonb not null,
  correct_answer jsonb not null,
  is_correct boolean not null,
  time_spent_ms int not null default 0,
  attempted_at timestamptz not null default now(),
  previous_attempt_count int not null default 0,
  difficulty text,
  subject_id uuid,
  chapter_id uuid,
  topic_id uuid,
  attempt_source text not null,
  explanation_viewed boolean not null default false,
  bookmarked boolean not null default false
);
create index attempts_user_idx on public.question_attempts (user_id, exam_id, attempted_at desc);
create index attempts_question_idx on public.question_attempts (user_id, question_id);

create table public.bookmarks (
  user_id uuid not null references public.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create table public.incorrect_questions (
  user_id uuid not null references public.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  wrong_count int not null default 1,
  last_wrong_at timestamptz not null default now(),
  resolved_at timestamptz,
  primary key (user_id, question_id)
);

create table public.study_progress (
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  status text not null default 'not_started',
  last_studied_at timestamptz,
  primary key (user_id, exam_id, topic_id)
);

create table public.daily_activity (
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id) on delete cascade,
  activity_date date not null,
  questions_solved int not null default 0,
  study_seconds int not null default 0,
  tests_completed int not null default 0,
  meaningful_activity boolean not null default false,
  primary key (user_id, exam_id, activity_date)
);

create table public.streak_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id) on delete cascade,
  activity_date date not null,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  unique (user_id, exam_id, activity_date)
);

create table public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id) on delete cascade,
  config jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  generated_at timestamptz not null default now()
);

create table public.revision_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.study_plans(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  topic_id uuid references public.topics(id),
  due_date date not null,
  status text not null default 'pending',
  completed_at timestamptz
);

-- ---------- AI ----------
create table public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  request jsonb not null,
  model text,
  provider text,
  prompt_version text,
  status text not null default 'queued',
  created_at timestamptz not null default now()
);

create table public.ai_validation (
  id uuid primary key default gen_random_uuid(),
  generation_id uuid not null references public.ai_generations(id) on delete cascade,
  question_id uuid references public.questions(id),
  stage text not null,
  result text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid references public.examinations(id),
  title text,
  created_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null,
  content text not null,
  context_refs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid not null references public.examinations(id),
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now(),
  consumed_at timestamptz
);

create table public.content_embeddings (
  id uuid primary key default gen_random_uuid(),
  source_type text not null,
  source_id uuid not null,
  content text not null,
  embedding vector(1536),
  unique (source_type, source_id)
);
create index content_embeddings_idx on public.content_embeddings using hnsw (embedding vector_cosine_ops);

-- ---------- ADMINISTRATION ----------
create table public.examination_approval_requests (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.examinations(id) on delete cascade,
  submitted_by uuid references public.users(id),
  report jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_id uuid references public.users(id),
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table public.content_approval (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  content_id uuid not null,
  submitted_by uuid references public.users(id),
  status text not null default 'pending',
  reviewer_id uuid references public.users(id),
  reviewed_at timestamptz
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id),
  actor_role text,
  action text not null,
  entity_type text,
  entity_id uuid,
  changes jsonb not null default '{}'::jsonb,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

create table public.system_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.users(id),
  updated_at timestamptz not null default now()
);

-- ---------- RLS baseline: enable, revoke defaults, grant minimum ----------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on table public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;

-- Reference content: readable by authenticated users, writable only by service_role.
grant select on public.examinations, public.examination_versions, public.examination_configurations,
  public.examination_eligibility, public.official_sources, public.examination_announcements,
  public.syllabus_versions, public.subjects, public.syllabus_units, public.chapters, public.topics,
  public.subtopics, public.tests, public.test_sections, public.test_questions,
  public.previous_year_papers, public.pyq_questions, public.answer_keys to authenticated;

-- Student-owned tables: all verbs granted, restricted by policies below.
grant select, insert, update, delete on public.users, public.student_profiles, public.academic_profiles,
  public.student_preferences, public.user_roles, public.exam_sessions, public.student_responses,
  public.exam_results, public.test_analytics, public.study_sessions, public.question_attempts,
  public.bookmarks, public.incorrect_questions, public.study_progress, public.daily_activity,
  public.streak_history, public.study_plans, public.revision_tasks, public.ai_generations,
  public.ai_validation, public.ai_conversations, public.ai_messages, public.ai_recommendations
  to authenticated;

grant select on public.questions, public.question_options, public.question_explanations,
  public.question_sources, public.question_tags, public.question_validation_logs to authenticated;
grant select on public.audit_logs, public.examination_approval_requests, public.content_approval,
  public.system_settings to authenticated;

-- Policies: reference content (published/active only)
create policy "exams_read" on public.examinations for select to authenticated using (status = 'active' or private.is_admin());
create policy "exam_versions_read" on public.examination_versions for select to authenticated using (status in ('active','pending_approval') or private.is_admin());
create policy "exam_config_read" on public.examination_configurations for select to authenticated using (true);
create policy "eligibility_read" on public.examination_eligibility for select to authenticated using (true);
create policy "sources_read" on public.official_sources for select to authenticated using (true);
create policy "announcements_read" on public.examination_announcements for select to authenticated using (true);
create policy "syllabus_read" on public.syllabus_versions for select to authenticated using (true);
create policy "subjects_read" on public.subjects for select to authenticated using (true);
create policy "units_read" on public.syllabus_units for select to authenticated using (true);
create policy "chapters_read" on public.chapters for select to authenticated using (true);
create policy "topics_read" on public.topics for select to authenticated using (true);
create policy "subtopics_read" on public.subtopics for select to authenticated using (true);
create policy "tests_read" on public.tests for select to authenticated using (status = 'published' or private.is_admin());
create policy "test_sections_read" on public.test_sections for select to authenticated using (true);
create policy "test_questions_read" on public.test_questions for select to authenticated using (true);
create policy "papers_read" on public.previous_year_papers for select to authenticated using (status = 'published' or private.is_admin());
create policy "paper_questions_read" on public.pyq_questions for select to authenticated using (true);
create policy "answer_keys_read" on public.answer_keys for select to authenticated using (key_stage = 'final' or private.is_admin());

-- Questions: only published visible to students; generated content still passes the same gate.
create policy "questions_read" on public.questions for select to authenticated
  using (visibility = 'published' or private.is_admin() or created_by = (select auth.uid()));
create policy "question_options_read" on public.question_options for select to authenticated using (true);
create policy "question_explanations_read" on public.question_explanations for select to authenticated using (true);
create policy "question_sources_read" on public.question_sources for select to authenticated using (true);
create policy "question_tags_read" on public.question_tags for select to authenticated using (true);
create policy "validation_logs_read" on public.question_validation_logs for select to authenticated using (private.is_admin());

-- Student-owned rows: strict per-user isolation using (select auth.uid()).
create policy "users_own" on public.users for select to authenticated using (id = (select auth.uid()) or private.is_admin());
create policy "users_update" on public.users for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles_all" on public.student_profiles for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "academic_all" on public.academic_profiles for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "preferences_all" on public.student_preferences for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "roles_read" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy "sessions_all" on public.exam_sessions for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "responses_all" on public.student_responses for all to authenticated using (exists (select 1 from public.exam_sessions s where s.id = session_id and (s.user_id = (select auth.uid()) or private.is_admin())));
create policy "results_read" on public.exam_results for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy "analytics_read" on public.test_analytics for select to authenticated using (exists (select 1 from public.exam_results r where r.id = result_id and (r.user_id = (select auth.uid()) or private.is_admin())));
create policy "study_sessions_all" on public.study_sessions for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "attempts_all" on public.question_attempts for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "bookmarks_all" on public.bookmarks for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "incorrect_all" on public.incorrect_questions for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "progress_all" on public.study_progress for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "activity_all" on public.daily_activity for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "streak_all" on public.streak_history for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "plans_all" on public.study_plans for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "revision_all" on public.revision_tasks for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "ai_gen_all" on public.ai_generations for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "ai_val_all" on public.ai_validation for all to authenticated using (private.is_admin() or exists (select 1 from public.ai_generations g where g.id = generation_id and g.user_id = (select auth.uid())));
create policy "conversations_all" on public.ai_conversations for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));
create policy "messages_all" on public.ai_messages for all to authenticated using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and (c.user_id = (select auth.uid()) or private.is_admin())));
create policy "recommendations_all" on public.ai_recommendations for all to authenticated using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()));

-- Admin-only tables
create policy "audit_read" on public.audit_logs for select to authenticated using (private.is_admin() or actor_id = (select auth.uid()));
create policy "approval_read" on public.examination_approval_requests for select to authenticated using (private.is_admin() or submitted_by = (select auth.uid()));
create policy "approval_write" on public.examination_approval_requests for all to authenticated using (private.authorize('owner')) with check (private.authorize('owner'));
create policy "content_approval_read" on public.content_approval for select to authenticated using (private.is_admin());
create policy "content_approval_write" on public.content_approval for all to authenticated using (private.authorize('owner')) with check (private.authorize('owner'));
create policy "settings_read" on public.system_settings for select to authenticated using (true);
create policy "settings_write" on public.system_settings for all to authenticated using (private.authorize('owner')) with check (private.authorize('owner'));

-- ---------- Seed: exam registry (metadata only; versions require owner activation) ----------
insert into public.examinations (id, code, name, category, country, status)
values ('00000000-0000-4000-8000-000000000001','NEET_UG','NEET UG','medical_entrance','India','active')
on conflict (id) do nothing;

insert into public.examination_versions (id, exam_id, version_label, status, is_current, pattern_source, pattern_source_url, notes, approved_by, approved_at)
values
 ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001','2026 — formally notified','active',true,
  'NEET (UG)-2026 Information Bulletin Ch.4','https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf',
  '180 questions / 720 marks / 180 min / OMR / +4 -1 0. Active default until Feb 2027 bulletin.', null, now()),
 ('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001','2027 — NTA website statement','pending_approval',false,
  'NTA exam page reviewed 16 Sep 2026','https://www.nta.gov.in/exams/neet/',
  '200 questions / 3h20m / candidate answers 180 / OMR. Section split not officially stated. Awaiting bulletin.', null, null),
 ('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000001','2027 — CBT announcement','draft',false,
  'Ministerial announcement 15 May 2026','https://www.thehindu.com/education/neet-ug-paper-leak-row-exam-to-go-fully-computer-based-from-next-year-says-education-minister-pradhan/article70981929.ece',
  'Conflicts with NTA OMR statement. Do not activate without official bulletin.', null, null)
on conflict (id) do nothing;

insert into public.examination_configurations (exam_version_id, mode, duration_minutes, total_questions, sections, languages, marking_scheme)
values
 ('00000000-0000-4000-8000-000000000011','omr',180,180,
  '[{"key":"physics","name":"Physics","questionCount":45},{"key":"chemistry","name":"Chemistry","questionCount":45},{"key":"biology","name":"Biology (Botany & Zoology)","questionCount":90}]'::jsonb,
  '{English,Hindi,Assamese,Bengali,Gujarati,Kannada,Malayalam,Marathi,Odia,Punjabi,Tamil,Telugu,Urdu}',
  '{"mcq":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4},"numerical":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4},"assertion_reason":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4},"statement":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4},"match_following":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4},"fill_blank":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4}}'::jsonb),
 ('00000000-0000-4000-8000-000000000012','omr',200,200,
  '[{"key":"physics","name":"Physics","questionCount":60},{"key":"chemistry","name":"Chemistry","questionCount":60},{"key":"biology","name":"Biology","questionCount":80}]'::jsonb,
  '{English,Hindi}',
  '{"mcq":{"correct":4,"wrong":-1,"unattempted":0,"dropped":4}}'::jsonb)
on conflict (exam_version_id) do nothing;
