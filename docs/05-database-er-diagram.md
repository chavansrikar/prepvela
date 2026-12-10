# 05 — Database Architecture & ER Diagram

> All tables use UUID primary keys (`gen_random_uuid()`) unless noted. Every student-owned table has a `user_id` foreign key with `ON DELETE CASCADE`. Timestamps `created_at/updated_at timestamptz DEFAULT now()`. Exam content tables are versioned and immutable after publication.
>
> **Production implementation note:** the running app uses **Neon Postgres** with Drizzle (`drizzle/0000_init.sql`, `drizzle/0001_question_ids.sql`); ownership is enforced by row-scoped Drizzle queries behind `currentUserId()`, not Supabase RLS. The RLS rules below remain the authoritative privacy model and should be re-applied as SQL policies if Supabase is ever reintroduced. The legacy Supabase draft is `supabase/migrations/0001_init.sql`.

## 1. Entity-Relationship diagram (core)

```mermaid
erDiagram
    USERS ||--o| STUDENT_PROFILES : has
    USERS ||--o| ACADEMIC_PROFILES : has
    USERS ||--o| STUDENT_PREFERENCES : has
    USERS ||--o{ USER_ROLES : holds
    USERS ||--o{ EXAM_SCORES_PROFILES : owns

    EXAMINATIONS ||--o{ EXAMINATION_VERSIONS : versioned_by
    EXAMINATION_VERSIONS ||--o{ EXAMINATION_CONFIGURATIONS : configured_by
    EXAMINATION_VERSIONS ||--o{ EXAMINATION_ELIGIBILITY : has
    EXAMINATION_VERSIONS ||--o{ OFFICIAL_SOURCES : cites
    EXAMINATION_VERSIONS ||--o{ SYLLABUS_VERSIONS : has
    EXAMINATIONS ||--o{ EXAMINATION_ANNOUNCEMENTS : posts
    EXAMINATIONS ||--o{ EXAMINATION_APPROVAL_REQUESTS : gated_by

    SYLLABUS_VERSIONS ||--o{ SUBJECTS : contains
    SUBJECTS ||--o{ SYLLABUS_UNITS : contains
    SYLLABUS_UNITS ||--o{ CHAPTERS : contains
    CHAPTERS ||--o{ TOPICS : contains
    TOPICS ||--o{ SUBTOPICS : contains

    QUESTIONS }o--|| SUBJECTS : classified_under
    QUESTIONS }o--o| CHAPTERS : mapped_to
    QUESTIONS }o--o| TOPICS : mapped_to
    QUESTIONS ||--o{ QUESTION_OPTIONS : has
    QUESTIONS ||--o{ QUESTION_EXPLANATIONS : has
    QUESTIONS ||--o{ QUESTION_SOURCES : provenance
    QUESTIONS ||--o{ QUESTION_TAGS : tagged
    QUESTIONS ||--o{ QUESTION_VALIDATION_LOGS : validated_by
    PREVIOUS_YEAR_PAPERS ||--o{ PYQ_QUESTIONS : contains
    QUESTIONS ||--o{ PYQ_QUESTIONS : appears_in
    PREVIOUS_YEAR_PAPERS ||--o{ ANSWER_KEYS : has

    TESTS ||--o{ TEST_SECTIONS : has
    TESTS ||--o{ TEST_QUESTIONS : has
    QUESTIONS ||--o{ TEST_QUESTIONS : used_in
    EXAM_SESSIONS }o--|| TESTS : runs
    EXAM_SESSIONS ||--o{ STUDENT_RESPONSES : records
    EXAM_SESSIONS ||--o| EXAM_RESULTS : produces
    EXAM_RESULTS ||--o| TEST_ANALYTICS : detailed_by

    STUDY_SESSIONS }o--|| USERS : logged_for
    QUESTION_ATTEMPTS }o--|| USERS : logged_for
    QUESTION_ATTEMPTS }o--|| QUESTIONS : about
    BOOKMARKS }o--|| QUESTIONS : saves
    INCORRECT_QUESTIONS }o--|| QUESTIONS : tracks
    STUDY_PROGRESS }o--|| TOPICS : tracks
    DAILY_ACTIVITY }o--|| USERS : aggregates
    STREAK_HISTORY }o--|| USERS : derives
    STUDY_PLANS ||--o{ REVISION_TASKS : schedules

    AI_GENERATIONS ||--o{ AI_VALIDATION : checked_by
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : contains
    AI_RECOMMENDATIONS }o--|| USERS : advises
    CONTENT_APPROVAL }o--|| QUESTIONS : reviews
    AUDIT_LOGS }o--|| USERS : actor
```

## 2. Table catalogue (keys, constraints, indexes)

### IDENTITY

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `users` | `id` (= auth.users.id) | — | `email unique` | `email`, `created_at` |
| `student_profiles` | `id` | `user_id` | `user_id unique`, `student_id unique` | `user_id`, `student_id` |
| `academic_profiles` | `id` | `user_id` | `user_id unique` | `user_id` |
| `student_preferences` | `user_id` (PK/FK) | `user_id` | one row per user | `user_id` |
| `user_roles` | `id` | `user_id`, `exam_id null` | `unique(user_id, role, exam_id)` | `(user_id)`, `(role)` |

Notes: DOB optional; phone optional; all non-essential fields nullable. `student_preferences.theme ∈ {light,dark,system}`, `language`, `notification_flags jsonb`. Roles: `student | content_reviewer | admin | owner`.

### EXAMINATION

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `examinations` | `id` | `owner_id` | `code unique`, `status ∈ {draft,pending_approval,active,retired}` | `code`, `status`, `category` |
| `examination_versions` | `id` | `exam_id` | `unique(exam_id, version_label)` | `(exam_id, is_current)` |
| `examination_configurations` | `id` | `exam_version_id` | one per version | `exam_version_id` |
| `examination_eligibility` | `id` | `exam_version_id` | — | `exam_version_id` |
| `official_sources` | `id` | `exam_version_id` | `url` | `exam_version_id`, GIN on `url` |
| `examination_announcements` | `id` | `exam_id` | — | `(exam_id, published_at desc)` |

`examination_configurations.pattern jsonb` (sections, question counts, duration, question types), `marking_scheme jsonb` (positive/negative per type), `question_config jsonb`, `languages text[]`, `eligibility_rules jsonb`, `registration_info jsonb`. This is the single source of truth for rendering and scoring — no NEET-specific code.

### CURRICULUM

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `subjects` | `id` | `exam_version_id` | `unique(exam_version_id, code)` | `(exam_version_id, sort_order)` |
| `syllabus_versions` | `id` | `exam_id` | `unique(exam_id, label)` | `(exam_id, is_current)` |
| `syllabus_units` | `id` | `syllabus_version_id`, `subject_id` | `unique(syllabus_version_id, subject_id, sort_order)` | `(syllabus_version_id, subject_id)` |
| `chapters` | `id` | `unit_id`, `subject_id` | `unique(unit_id, code)` | `(subject_id)`, `GIN(name)` |
| `topics` | `id` | `chapter_id` | `unique(chapter_id, name)` | `chapter_id` |
| `subtopics` | `id` | `topic_id` | `unique(topic_id, name)` | `topic_id` |

Version diffing (added/removed topics) is computed by comparing two `syllabus_versions` via a service, not stored denormalized. `ncert_reference`, `learning_objectives jsonb`, `question_distribution jsonb` on chapters where reliable.

### QUESTION BANK

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `questions` | `id` | `exam_id`, `syllabus_version_id`, `subject_id`, `chapter_id null`, `topic_id null`, `created_by` | — | `(exam_id, subject_id, chapter_id, topic_id)`, `(exam_id, status)`, `(difficulty)`, GIN on `tags` via join, `GIN(stem tsvector)` |
| `question_options` | `id` | `question_id` | `unique(question_id, label)` | `question_id` |
| `question_explanations` | `id` | `question_id` | `unique(question_id, language)` | `question_id` |
| `question_sources` | `id` | `question_id` | — | `question_id` |
| `question_tags` | `id` | `question_id` | `unique(question_id, tag)` | `tag`, `question_id` |
| `question_validation_logs` | `id` | `question_id` | — | `(question_id, created_at desc)` |
| `previous_year_papers` | `id` | `exam_id`, `subject_id`, `source_id` | `unique(exam_id, year, paper_code, subject_id)` | `(exam_id, year desc)`, `subject_id` |
| `pyq_questions` | `id` | `paper_id`, `question_id` | `unique(paper_id, question_number)` | `(paper_id, question_number)`, `question_id` |
| `answer_keys` | `id` | `paper_id`, `question_id`, `source_id` | `unique(paper_id, question_id)` | `paper_id` |

`questions.source_type ∈ {official_pyq, ai_generated, expert_authored}` — **never** mislabel generated items as PYQ. `status ∈ {draft, validating, validated, approved, published, rejected}`. `content jsonb` holds type-specific payload (match-the-following pairs, assertion/reason, numerical etc.); `correct_answer jsonb`. Content is immutable after publish — edits create a new row (`supersedes_id`).

### ASSESSMENT

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `tests` | `id` | `exam_id`, `syllabus_version_id`, `created_by` | — | `(exam_id, type)`, `created_by` |
| `test_sections` | `id` | `test_id`, `subject_id null` | `unique(test_id, sort_order)` | `test_id` |
| `test_questions` | `id` | `test_id`, `question_id`, `section_id null` | `unique(test_id, question_id)` | `test_id`, `question_id` |
| `exam_sessions` | `id` | `user_id`, `test_id`, `exam_id` | — | `(user_id, exam_id, status)`, `ends_at` |
| `student_responses` | `id` | `session_id`, `question_id` | `unique(session_id, question_id)` | `session_id`, `question_id` |
| `exam_results` | `id` | `session_id`, `user_id` | `session_id unique`, `user_id` | `(user_id, exam_id, calculated_at desc)` |
| `test_analytics` | `id` | `result_id` | `result_id unique` | `result_id` |

`exam_sessions.status ∈ {active, submitted, expired, abandoned}`, `sync_version int` for optimistic concurrency, `server_offset_ms`, `local_state jsonb` (recoverable draft). `exam_results` stores authoritative `total_score`, `max_score`, breakdown JSONB, `calculation_version`.

### LEARNING

| Table | PK | Key FKs | Unique / constraints | Indexes |
|---|---|---|---|---|
| `study_sessions` | `id` | `user_id`, `exam_id`, `subject_id`, `chapter_id`, `topic_id` | — | `(user_id, exam_id, started_at desc)` |
| `question_attempts` | `id` | `user_id`, `exam_id`, `question_id`, `session_id null`, `response_id null` | — | `(user_id, exam_id, attempted_at desc)`, `(user_id, question_id)`, `attempt_source` |
| `bookmarks` | — | `user_id`, `question_id` | `unique(user_id, question_id)` | `user_id` |
| `incorrect_questions` | — | `user_id`, `question_id` | `unique(user_id, question_id)` | `user_id`, `wrong_count desc` |
| `study_progress` | — | `user_id`, `exam_id`, `topic_id` | `unique(user_id, exam_id, topic_id)` | `(user_id, exam_id, status)` |
| `daily_activity` | — | `user_id`, `exam_id` | `unique(user_id, exam_id, activity_date)` | `(user_id, activity_date desc)` |
| `streak_history` | `id` | `user_id`, `exam_id` | `unique(user_id, exam_id, activity_date)` | `(user_id, exam_id, activity_date desc)` |
| `study_plans` | `id` | `user_id`, `exam_id` | — | `(user_id, exam_id, generated_at desc)` |
| `revision_tasks` | `id` | `plan_id`, `user_id`, `exam_id`, `topic_id null` | — | `(user_id, due_date)`, `status` |

`attempt_source ∈ {topic_practice, chapter_practice, pyq, full_mock, sectional_mock, ai_quiz, custom, daily_challenge}`. `daily_activity.activity_date` computed in the student's time zone; `meaningful_activity` set only when configured thresholds (questions/study time/test) are met — logins/visits never count.

### AI, ADMIN, SUPPORTING

| Table | PK | Key FKs | Notes |
|---|---|---|---|
| `ai_generations` | `id` | `user_id`, `exam_id` | request jsonb, model, provider, prompt_version, status |
| `ai_validation` | `id` | `generation_id`, `question_id null` | stage ∈ 8 pipeline stages, result, details jsonb |
| `ai_conversations` | `id` | `user_id`, `exam_id` | title, created_at |
| `ai_messages` | `id` | `conversation_id` | role, content, context_refs jsonb |
| `ai_recommendations` | `id` | `user_id`, `exam_id` | type, payload jsonb, consumed_at |
| `content_embeddings` | `id` | `source_type`, `source_id` | `embedding vector(1536)`, HNSW index; RAG over verified content only |
| `examination_approval_requests` | `id` | `exam_id`, `submitted_by`, `reviewer_id` | report jsonb, status, reviewed_at, notes |
| `content_approval` | `id` | `content_type`, `content_id`, `submitted_by`, `reviewer_id` | status, reviewed_at |
| `audit_logs` | `id` | `actor_id` | action, entity_type/id, changes jsonb, ip, user_agent |
| `system_settings` | `key` (PK) | `updated_by` | value jsonb |

## 3. Row Level Security (summary)

- Students: `USING (auth.uid() = user_id)` with `WITH CHECK` on all private tables.
- Published content: `USING (status = 'published')` read-only to authenticated; writes only via `service_role` / admin SECURITY DEFINER functions.
- Admin: `is_owner()` / `is_admin()` helper functions used in policies; owner-only policies on `examination_approval_requests`, `system_settings`.
- `exam_results`: readable only by owning `user_id` and admins; no cross-user access path.
- RLS recursion avoided by `SECURITY DEFINER` helper functions with fixed `search_path`.

**Research-validated RLS implementation rules (Architecture agent):**
1. For **every** exposed table, migrations must: `alter table ... enable row level security;`, `revoke all on table ... from anon, authenticated;`, grant only required privileges, then add one policy per operation with an explicit `to authenticated` / `to anon` clause. Policies alone do not revoke default grants ([Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [API security](https://supabase.com/docs/guides/api/securing-your-api)).
2. Use `using ((select auth.uid()) = user_id)` — the `(select ...)` wrapper caches the call per statement ([docs](https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select)).
3. Index every column a policy filters on; a composite PK indexes only its leading column ([docs](https://supabase.com/docs/guides/database/postgres/row-level-security#add-indexes)).
4. Put helper functions and membership/role tables in a non-exposed `private` schema; `security definer` with `set search_path = ''` and fully-qualified names; avoid recursive policies ([docs](https://supabase.com/docs/guides/database/postgres/row-level-security#use-security-definer-functions)).
5. Store roles in `app_metadata` via a Custom Access Token Hook, never in user-editable `user_metadata`; implement an `authorize()` security definer for RBAC checks ([docs](https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac)).
6. `service_role` has `bypassrls` — keep it server-side only; it is the sole writer for platform-owned immutable tables.
7. Write pgTAP tests under `supabase/tests/` and run `supabase test db` in CI for every secured table ([docs](https://supabase.com/docs/guides/database/postgres/row-level-security#policy-tests)).
8. Add `visibility` column + partial index on published questions/content; students can SELECT only `visibility = 'published'`.
9. `content_embeddings` uses `vector(1536)` with HNSW index; use iterative scans when combining vector search with filters ([pgvector](https://supabase.com/docs/guides/database/extensions/pgvector)).

## 4. Aggregation strategy

- Raw `question_attempts` retained for audit (retention policy configurable, default 3 years).
- `daily_activity` updated incrementally per meaningful event (upsert), not recomputed from full history.
- Dashboard summary read from a `student_summary` materialized view / cached table refreshed by job or on write; avoids scanning entire attempt history on page load.
- Streak recomputed only on activity-date change via job, stored in `streak_history`.

## 5. Data retention & integrity

- Soft deletes (`deleted_at`) on user-generated content; hard deletes only for account deletion requests.
- Exam/syllabus versions immutable; superseding creates new version.
- Every result stores `calculation_version` so historical scores remain reproducible.
- FK `ON DELETE CASCADE` for user-owned data; `RESTRICT` for published reference content.
