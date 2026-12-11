# 18 — Consolidated Test Report

## Unit tests (`npm test`) — 41/41 pass

| Suite | Coverage |
|---|---|
| `scoring.test.ts` | +4/−1/0, dropped (+4 to all), multi-correct, all-correct, numerical text answers, session totals, accuracy rounding, no full-history scans |
| `streak.test.ts` | Timezone-aware dates, meaningful-activity thresholds, merge logic, consecutive days, one grace day, two-day reset, ignoring non-meaningful days |
| `validation.test.ts` | 9-stage pipeline, option/answer failures, duplicate stems, human-review flags, AI publish gate |
| `phase3-4.test.ts` | Official-domain allowlist, paper SHA/domain checks, OCR/verifier/key-stage rules, planner ordering, grounded mentor refusal, AI validation |
| `content-bank.test.ts` | ≥150 questions, subject coverage, all 50 syllabus units, "not a PYQ" labelling, validation of all 190 authored questions, no duplicates |

## Smoke test (`npm run test:smoke`)

Runs against a live instance (`BASE_URL`, default `http://localhost:3000`): health, landing, dashboard, practice, questions API, session → sync → submit, duplicate-submit rejection (409), stats, and invalid admin input rejection. **All checks pass** against the local demo build.

CI (`.github/workflows/ci.yml`) runs install → typecheck → unit tests → build → dev server → smoke on every push/PR.

## Static checks

- `npm run typecheck` — pass (strict TypeScript).
- `npm run build` — pass (Next.js 16, all routes compile; public pages static, private/dynamic routes server-rendered).

## Security checks exercised

- Cross-user result access returns 404 (store filters by `user_id`).
- Owner-only endpoints gated by `requireOwner()`; generated questions and papers cannot be published by non-owners.
- Duplicate submission rejected with 409; idempotency key echoed.
- Provenance validation rejects non-official domains and missing SHA-256.
- Security headers configured (`nosniff`, `DENY` framing, referrer policy, permissions policy, HSTS).
- Rate limiting on signup, generation and mentor endpoints (in-memory; upgrade to WAF/Redis for multi-instance).

## Not yet tested

- Live Neon/Auth.js production mode (no credentials in this workspace).
- Live LLM provider calls (no `AI_API_KEY`).
- Browser-driven E2E (Playwright), load/stress tests, and automated RLS policy tests (`supabase test db` equivalent) — documented as remaining work.

Full details: `docs/14-phase2-report.md`, `16-phase3-report.md`, `17-phase4-5-and-ui-report.md`.
