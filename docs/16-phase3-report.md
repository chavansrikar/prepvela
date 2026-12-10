# 16 — Phase 3 Implementation & Test Report

## 1. Built

| Feature | Files | Behaviour |
|---|---|---|
| Validated AI generation | `src/lib/ai/generator.ts`, `src/lib/ai/provider.ts`, `src/lib/validation.ts`, `/api/ai/quiz/generate`, `/api/ai/jobs/[id]`, `/api/ai/generations/[id]/approve`, `/ai-lab` | Provider-independent OpenAI-compatible adapter (`AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`). Offline fallback uses deterministic templates explicitly labelled "not an official PYQ and not a live model output". Every draft runs the 9-stage validation pipeline; **owner approval is required** before a generated question enters the bank |
| Grounded mentor | `src/lib/ai/rag.ts`, `/api/ai/mentor/messages`, `/api/ai/mentor/conversations/[id]`, `/mentor` | Retrieval over labelled sample questions + NMC/NTA syllabus units only. Cites sources, refuses outside corpus, uses weak subjects derived from recorded stats. No personal names/emails sent to the provider; rate limited |
| Planner | `src/lib/planner.ts`, `/api/plans/generate`, `/api/plans`, `/api/plans/[id]`, `/planner` | Generates daily/weekly tasks from target date, hours, available days, weak topics, completed chapters and revision frequency; user can toggle/edit tasks; plan persisted |
| Persistence | `src/lib/server/schema.ts`, `drizzle/0002_phase3.sql`, `neon-store.ts`, `store.ts`, `demo-store.ts` | `ai_generations`, `ai_validations`, `study_plans`, `ai_conversations`, `ai_messages` in Neon; equivalent in demo adapter |

## 2. Verification

- `npm run typecheck` — pass. `npm test` — 27/27 pass. `npm run build` — pass (35 routes).
- Demo-mode HTTP smoke test:
  - Generate 10 questions → job created, `mode: offline_template`, 10 items.
  - Validation bug found and fixed: the first draft was compared against itself in duplicate detection. After fix, all 10 drafts pass deterministic checks (factual/ambiguity checks still flagged for human review).
  - Mentor on a covered topic → retrieval-only answer with 1 citation; on an out-of-corpus question → explicit refusal.
  - Plan generation → 120 tasks, first "Study Physics: Physics and Measurement", last date 2027-02-05; PATCH persisted a completed task.
  - Owner approval → generated question added to the labelled practice bank (question count 6 → 7).

## 3. Honest limitations

- No `AI_API_KEY` in this environment: provider calls were not exercised. The adapter is implemented but unverified against a live provider.
- Generation currently completes inside the request (capped at 50 items). Move to a queue/Edge Function at scale.
- The offline template generator is explicitly labelled and is **not** a substitute for a live model.
- Mentor retrieval is keyword-based over a small verified corpus; embeddings/pgvector are a later improvement.
- Generated questions are published into the practice bank with `source_type='ai_generated'` and visible "AI generated" badges; they are never PYQs.

## 4. Next

Owner console (Phase 5), PYQ ingestion workflow (Phase 4), E2E/security/performance suite (Phase 6), then Vercel deployment once credentials are connected.
