# 09 — Development Milestones

> Estimates assume one lead + parallel agents; durations are indicative, not commitments. Each milestone has an exit criterion tied to the integration gates in doc 06.

| Phase | Milestone | Key deliverables | Exit criteria | Est. |
|---|---|---|---|---|
| 0 | Product discovery | Competitive research, brand decision, MVP, PRD, risk list | Docs 01/02/03 signed off; name + tagline chosen | 1–2 wks |
| 1 | Architecture | System arch, ER diagram, API contracts, agent plan, design system, cost model | G0 contract freeze; no unresolved conflicts | 1–2 wks |
| 2 | Core development | Auth, profiles, exam registry, curriculum engine, question bank, study sessions, CBT engine | G1 + G2 + G3; core journey works against DB | 4–6 wks |
| 3 | Learning intelligence | Attempt tracking, analytics, streaks, planner, AI quiz generator, mentor | G4 + G6; stats derived from real attempts | 3–4 wks |
| 4 | NEET UG content | Info centre, syllabus (all versions), verified PYQs, mocks, counselling guide | G5; owner-approved content, citations, zero fabricated PYQs | 3–5 wks |
| 5 | Administration | Owner dashboard, approvals, content review, roles, audit, AI usage | Exam publish impossible without owner approval (tested) | 2–3 wks |
| 6 | Optimization | Mobile pass, performance, security, DB tuning, automated tests | G7; full test report green | 2–3 wks |
| 7 | Deployment | GitHub, Supabase, Vercel, monitoring, docs | G8; all 22 acceptance criteria demonstrated in production | 1–2 wks |

## Milestone detail

### M0 — Discovery
- **Inputs:** master prompt, live research (competitors, NTA sources, brand/trademark, PYQ legality).
- **Outputs:** `01-product-research.md`, `02-brand-evaluation.md`, `03-prd.md`.
- **Decision points:** final brand, MVP scope, monetization, first-exam configuration.

### M1 — Architecture
- **Outputs:** docs 04–10.
- **Decision points:** monolith vs services, Supabase, rendering strategy, local-first CBT, AI approval policy.

### M2 — Core (foundation first)
1. Supabase project + migrations + RLS + seed of exam registry (NEET UG draft).
2. Auth + onboarding + profiles + exam profiles.
3. Curriculum tree APIs + question bank APIs + filters.
4. Session + sync + submit + authoritative scoring engine (generic marking scheme).
5. Minimal CBT UI + palette + timer + recovery.
- **Test:** register → select NEET → answer PYQ-style verified questions → submit → see server-calculated result.

### M3 — Intelligence
1. Attempt recording (all sources) + unique vs total counts.
2. Dashboard aggregates + interactive charts + drill-down.
3. Streak (time-zone aware, non-punitive) + heatmap.
4. Mistakes/unattempted repository + one-click practice.
5. Planner + revision tasks.
6. AI quiz generation (async + validation) and mentor (RAG).
- **Test:** all stats reconcile with recorded attempts; no fabricated values.

### M4 — NEET content
- Info centre pages (static), syllabus version(s), PYQ repository with citations, mock tests, answer-key verification, counselling guide.
- **Gate:** every PYQ row has source URL + verification status; owner publishes.

### M5 — Admin
- Approval workflow enforced server-side; role separation; audit log; system settings.
- **Test:** an agent/reviewer cannot publish an exam or question; owner can.

### M6 — Quality
- Unit/integration/E2E/stress/security suites; mobile Lighthouse; cost review.
- **Output:** `docs/test-report.md`.

### M7 — Release
- Vercel deploy, Supabase production, env secrets, monitoring, runbook, user docs.
- **Acceptance:** walk through §24 of master prompt, one by one, with evidence.

## Cross-cutting checkpoints

- Every milestone ends with the lead running integration gates and recording results in `docs/reports/`.
- Any requirement that cannot be met is documented in `docs/limitations.md` with an alternative — never silently skipped.
- Research accuracy is re-checked before content publication (sources can change).
