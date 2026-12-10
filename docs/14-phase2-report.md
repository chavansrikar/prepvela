# 14 — Phase 2 Implementation & Test Report

**Status:** Phase 2 core vertical slice implemented, typechecked, unit-tested and smoke-tested. Production Supabase wiring is the next integration step.

## 1. What was built

| Area | Files | Notes |
|---|---|---|
| Domain services | `src/lib/types.ts`, `scoring.ts`, `streak.ts`, `validation.ts` | Pure, framework-free, unit-tested. Scoring implements NTA rules: +4/−1/0, dropped questions +4 to all, multiple-correct and all-correct handling, numerical/fill answers |
| Versioned exam registry | `src/lib/seed/exams.ts`, `supabase/migrations/0001_init.sql` | Three NEET versions: 2026 notified **active**; 2027 NTA-website statement pending; CBT claim draft. Section split of the 200Q statement explicitly flagged as illustrative, not official |
| Database | `supabase/migrations/0001_init.sql` | ~45 normalized tables across identity, exams, curriculum, bank, assessment, learning, AI and admin; RLS enabled + default grants revoked on every table; `(select auth.uid())` policies; `private` helper functions; indexes; seed of exam registry |
| API | `src/app/api/**` | profile, exams, questions, curriculum tree, attempts, sessions start/sync/submit, results, stats, mistakes; Zod validation; idempotent submit; 404 for foreign results |
| UI | `src/app/**`, `src/components/ui/**`, `public/manifest.webmanifest` | Mobile-first PWA shell, onboarding, dashboard, syllabus tree, practice with explanations, CBT runtime (IndexedDB autosave, palette, mark-for-review, timer, sync indicator, recovery), result review, analytics, exam info centre with citations, honest mentor placeholder |
| Tests | `tests/**`, `vitest.config.mjs` | 27 unit tests |

## 2. Verification performed

- `npm run typecheck` — **pass**.
- `npm test` — **27/27 pass** (scoring 12, streak 9, validation 6).
- `npm run build` — **pass** (Next.js 16.5.1, 19 routes, 8 static / 11 dynamic).
- HTTP smoke test against `npm run dev`:
  - POST `/api/profile` → 201 with generated student ID.
  - POST `/api/sessions` → session + 6 question IDs + server `endsAt`.
  - POST `/api/sessions/:id/sync` → 5–6 answers applied, no conflicts.
  - POST `/api/sessions/:id/submit` → `totalScore 24 / maxScore 24`, 6 correct, 0 wrong, server-calculated.
  - Second submit of same session → **409 ALREADY_SUBMITTED** (idempotency).
  - GET `/api/stats` → 6 attempts, 6 unique, 100% accuracy, subject breakdown.
  - GET `/api/mistakes` → empty for a perfect attempt.
  - GET `/api/results/:id` → per-question review with explanations.

## 3. Bugs found and fixed during testing

1. Multi-correct and all-correct NTA marking rules were initially conflated with "dropped" → corrected in `scoring.ts` with dedicated unit tests.
2. Numerical questions (`answerText`) were scored as dropped → corrected; practice and CBT UIs now provide a text-answer input.
3. `syncSession` type mismatch in the sync route → fixed by attaching `questionId` from the map key.
4. Demo store recorded mock attempts using a raw option comparison instead of the canonical scoring engine → now uses `scoreQuestion`, so attempt stats match the result.

## 4. Known limitations (explicit, not hidden)

- **Demo mode by default.** `NEXT_PUBLIC_DEMO_MODE=true` uses a local file-backed adapter (`.data/demo.json`) so the journey runs without credentials. It is labelled as sample content everywhere; no fabricated PYQs. Production requires Supabase provisioning + running `0001_init.sql` + wiring a JWT-scoped Supabase client into the repository layer.
- Sample content is **6 expert-authored questions**, not a question bank. Full verified PYQ ingestion is Phase 4 and, per doc 13, starts with officially verifiable 2025/2026 material only.
- The 2027 NTA website statement's 200Q section split is illustrative and flagged in the UI; no claim of official section counts.
- Full mock uses all 6 sample questions rather than 180; the timer follows the notified duration. This is a demo constraint, not a production behaviour.
- Mentor, AI generation, planner, owner dashboard and RAG are Phase 3/5 — currently marked as such in the UI, not silently stubbed as working.
- No auth in demo mode; production auth is Supabase Auth with RLS (schema ready, client wiring pending).

## 5. Next steps

1. Wire the Supabase repository adapter (JWT-scoped client, service role only in background jobs).
2. Add pgTAP RLS policy tests and run `supabase test db`.
3. Phase 3: attempt analytics depth, planner, AI generation pipeline, mentor RAG.
4. Phase 4: PYQ ingestion workflow with OCR + double-entry + owner approval.
5. Phase 5/6: admin console, E2E/security/performance tests, Vercel deployment.
