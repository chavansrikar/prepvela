# 07 — API Design (v1)

> Base: `/api/v1`. All endpoints JSON. Auth: Supabase Bearer JWT (cookies for web). Every request validated with shared Zod schemas. Errors use one envelope. Write endpoints that mutate scores/results require `Idempotency-Key`.

## 0. Conventions

- Success: `{ "data": <payload>, "meta": { "requestId", "cursor?": } }`.
- Error: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }` with appropriate HTTP status.
- Status codes: 200/201/204 / 400 / 401 / 403 / 404 / 409 (conflict/stale version) / 429 / 500.
- Pagination: cursor-based `?limit=20&cursor=<opaque>`; max limit 100; `meta.nextCursor`.
- Caching: public GETs return `ETag` + `Cache-Control: public, max-age=300, stale-while-revalidate=86400`.
- Rate limits: default 120 req/min/user; AI generate 10/hour; auth 20/min/IP.

## 1. Identity & profiles

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/bootstrap` | yes | First-login: create user + profile rows, return onboarding state |
| GET | `/me` | yes | User + profile + preferences + roles |
| PATCH | `/me/profile` | yes | Update account/profile fields (allowlisted) |
| PATCH | `/me/academic` | yes | Update academic profile |
| PATCH | `/me/preferences` | yes | Theme, language, timezone, targets |
| POST | `/me/exam-profiles` | yes | Add an exam to candidate's prep set |
| GET | `/me/exam-profiles` | yes | List exam profiles with independent targets |
| PATCH | `/me/exam-profiles/:examId` | yes | Update one exam's target/level/start date |
| DELETE | `/me/exam-profiles/:examId` | yes | Remove exam profile (soft) |

## 2. Examination registry & info

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/exams` | public | List active exams (SSG/ISR source) |
| GET | `/exams/:code` | public | Exam overview metadata |
| GET | `/exams/:code/info/:section` | public | eligibility, registration, pattern, marking, admit-card, answer-key, results, counselling, admission (static content) |
| GET | `/exams/:code/versions` | public | Version history; current vs archived |
| GET | `/exams/:code/announcements` | public | Paginated announcements |
| GET | `/exams/:code/sources` | public | Official source citations |

## 3. Curriculum

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/exams/:code/curriculum/tree?version=...` | public | Subject→Unit→Chapter→Topic→Subtopic tree (cached) |
| GET | `/exams/:code/curriculum/chapters/:id` | public | Chapter detail, NCERT refs, objectives, distribution |
| GET | `/exams/:code/curriculum/diff?from=&to=` | public | Added/removed topics between syllabus versions |
| GET | `/exams/:code/curriculum/progress` | yes | Per-user progress vs. syllabus |

## 4. Question bank & PYQs

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/questions?exam=&subject=&chapter=&topic=&type=&difficulty=&source=&status=published&limit=&cursor=` | yes | Paginated, filtered search (never full dump) |
| GET | `/questions/:id` | yes | Single question + options + explanation (provenance included) |
| POST | `/questions/search` | yes | Full-text / semantic search (RAG-backed), paginated |
| GET | `/papers?exam=&year=&subject=` | public | PYQ catalog metadata (SSG/ISR) |
| GET | `/papers/:id` | yes | Paper manifest: question IDs + numbers, answers withheld until submission |
| GET | `/papers/:id/questions?limit=&cursor=` | yes | Paginated question bodies for a paper attempt |
| GET | `/questions/:id/similar` | yes | Similar questions for remediation |

`source` filter distinguishes `official_pyq` vs `ai_generated` vs `expert_authored`; generated items are never labeled official.

## 5. Assessment / CBT

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/tests` | yes (owner/reviewer) | Create test definition from config |
| GET | `/tests?exam=&type=` | yes | List available tests |
| GET | `/tests/:id/manifest` | yes | Sections, question IDs, timing, marking scheme snapshot |
| POST | `/sessions` | yes | Start session → returns sessionId, server time, `ends_at` |
| POST | `/sessions/:id/sync` | yes | Batch upsert responses `{syncVersion, answers[]}`; returns conflicts |
| POST | `/sessions/:id/submit` | yes | Idempotent final submit; server computes authoritative result |
| GET | `/sessions/:id` | yes | Active session state + server time (for recovery) |
| GET | `/sessions/:id/recover` | yes | Reconcile local IndexedDB state with server after reconnect |
| GET | `/results/:id` | yes | Full result report (owner or admin only) |
| GET | `/results?exam=&from=&to=&limit=&cursor=` | yes | Result history |
| GET | `/results/:id/analytics` | yes | Subject/chapter/topic/difficulty breakdown + comparison |
| POST | `/results/:id/retake` | yes | Create a fresh session from same test (old results preserved) |

Sync contract: `answers[] = {questionId, selectedAnswer, timeSpentMs, visited, markedForReview}`. Server returns `{applied: [], conflicts: [{questionId, serverVersion, clientVersion}], serverTime}`. Submit recomputes from canonical answers — client score ignored.

## 6. Learning intelligence

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/attempts/batch` | yes | Batch record practice attempts (idempotent) |
| GET | `/attempts?exam=&source=&from=&to=&limit=&cursor=` | yes | Attempt history |
| GET | `/me/stats?exam=&range=7d|30d|all` | yes | Cached summary stats (from summary table) |
| GET | `/me/activity/heatmap?exam=&from=&to=` | yes | Daily activity for heatmap/calendar |
| GET | `/me/streak?exam=` | yes | Current/longest streak, milestones |
| GET | `/me/weakness?exam=` | yes | Weak/strong topics, repeated mistakes |
| GET | `/me/mistakes?exam=&limit=&cursor=` | yes | Incorrect + unattempted repository |
| POST | `/me/mistakes/practice` | yes | Create practice session from incorrect questions |
| POST | `/bookmarks` / DELETE | yes | Toggle bookmark |
| GET | `/progress?exam=` | yes | Study progress by subject/chapter/topic |
| GET | `/study-sessions?exam=&limit=&cursor=` | yes | Session history |

## 7. Planner

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/plans?exam=` | yes | Current plan + tasks |
| POST | `/plans/generate` | yes | Generate plan from constraints (target date, hours, level) |
| PATCH | `/plans/:id` | yes | Manual edits (user overrides) |
| POST | `/plans/:id/tasks/:taskId/complete` | yes | Mark task done |
| GET | `/plans/:id/revisions?due=` | yes | Due revision tasks |

## 8. AI generation & mentor

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/ai/quiz/generate` | yes | Async job: enqueue generation request; returns jobId |
| GET | `/ai/jobs/:id` | yes | Job status + question IDs once approved |
| POST | `/ai/questions/:id/validate` | reviewer | Run validation stages, return report |
| POST | `/ai/questions/:id/approve` | reviewer/admin | Approve/reject generated question |
| POST | `/ai/mentor/messages` | yes | Send message, stream response (RAG over verified content only) |
| GET | `/ai/mentor/conversations?limit=&cursor=` | yes | Conversation history |
| GET | `/ai/recommendations?exam=` | yes | Personalized recommendations |

Generation request schema: `{examId, subjectId?, chapterId?, topicId?, count, difficulty, formats[], timeLimitSec, includePYQ, includeAI, includeWeakOnly}`. Quick presets 10/20/30/50/100. Jobs are background; publish requires reviewer approval.

## 9. Admin / owner

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/admin/exams?status=` | admin | Exam list with approval states |
| POST | `/admin/exams/:id/approval` | **owner** | Approve/reject exam onboarding (report attached) |
| POST | `/admin/syllabus/:version/publish` | **owner** | Publish major syllabus update |
| GET | `/admin/questions?status=&source=` | reviewer | Review queue |
| POST | `/admin/questions/:id/publish` | **owner** | Publish verified PYQ / content |
| GET | `/admin/users?limit=&cursor=` | admin | Student management |
| PATCH | `/admin/users/:id/roles` | **owner** | Role changes |
| POST | `/admin/announcements` | admin | Post announcement |
| GET | `/admin/ai-usage` | admin | AI usage/cost monitoring |
| GET | `/admin/health` | admin | System health, job queue status |
| GET | `/admin/audit-logs?actor=&from=&to=` | admin | Audit trail |
| PATCH | `/admin/settings/:key` | **owner** | System settings |

## 10. Representative schemas (Zod, shared)

```ts
StartSessionRequest = {
  testId: uuid, examId: uuid, clientTimeMs: number
}
StartSessionResponse = {
  sessionId: uuid, serverTimeMs: number, endsAt: number,
  manifestUrl: string
}

SyncRequest = {
  syncVersion: int,
  answers: Array<{
    questionId: uuid, selectedAnswer: string|string[],
    timeSpentMs: int, visited: boolean, markedForReview: boolean
  }>
}
SyncResponse = {
  applied: uuid[], conflicts: Array<{questionId, serverVersion, clientVersion}>,
  serverTimeMs: number
}

SubmitResponse = {
  resultId: uuid, totalScore: number, maxScore: number,
  correct: int, incorrect: int, unanswered: int,
  calculatedAt: string, reportUrl: string
}
```

## 11. Non-functional contracts

- All reads of another user's `result`, `attempt`, `session`, or `profile` return 404 (not 403) to avoid enumeration.
- All mutation responses include `requestId` for audit correlation.
- AI endpoints never receive unnecessary personal fields (profile minimization); context assembled server-side from verified data only.
- API keys/DB credentials never appear in client bundles; only Supabase anon key (RLS-protected) is public.
