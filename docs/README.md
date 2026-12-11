# PrepVela — Discovery & Architecture Documentation

> Working directory `examora` retained from the brief; brand recommendation is **PrepVela** (doc 02), rename at first code commit after sign-off.
> Status: **Phase 0/1 complete — awaiting architecture validation. No application code written.**

## Deliverables (master prompt §25)

| # | Document | Contents |
|---|---|---|
| 01 | [Product research](01-product-research.md) | 18 competitors, feature matrix, gaps, monetization, MVP, roadmap, risks |
| 02 | [Brand evaluation](02-brand-evaluation.md) | EXAMORA critique, 5 alternatives, scored table, recommendation, live RDAP checks |
| 03 | [PRD](03-prd.md) | Vision, personas, FR-1…FR-11, journeys, NFRs, MVP, acceptance traceability |
| 04 | [System architecture](04-system-architecture.md) | Modules, rendering strategy, CBT reliability, multi-exam extensibility, decisions |
| 05 | [Database & ER diagram](05-database-er-diagram.md) | Mermaid ER, table catalogue, RLS rules, aggregation and retention |
| 06 | [Multi-agent execution plan](06-multi-agent-execution-plan.md) | 12 agents, isolation, RACI, definition of done, integration gates G0–G8 |
| 07 | [API design](07-api-design.md) | `/api/v1` endpoints, request/response contracts, idempotency, errors, limits |
| 08 | [UI/UX design system](08-uiux-design-system.md) | Tokens, components, screens, mobile CBT, performance budget, a11y, PWA |
| 09 | [Development milestones](09-development-milestones.md) | Phases 0–7, exit criteria, estimates |
| 10 | [Risk & cost assessment](10-risk-cost-assessment.md) | 15 risks, cost model 1k/10k/100k MAU, go/no-go thresholds |
| 11 | [NEET UG dossier](11-neet-ug-research-dossier.md) | Official rules, syllabus, pattern conflict, marking, key, counselling, sources |
| 12 | [Blockers & limitations](blockers.md) | Research limitations and open decisions |
| 13 | [PYQ & legal sources](13-pyq-research.md) | Official holdings, copyright, verification workflow, corrected coverage plan |
| 14 | [Phase 2 report](14-phase2-report.md) | Implemented modules, test results, bugs fixed, limitations, next steps |
| 15 | [Production readiness](15-production-readiness.md) | Neon pivot, deploy status, verification, remaining work |
| 16 | [Phase 3 report](16-phase3-report.md) | AI generation pipeline, grounded mentor, planner, smoke tests |
| 17 | [Phase 4/5 & UI](17-phase4-5-and-ui-report.md) | Verified PYQ ingestion, owner console, visual redesign |
| 18 | [Test report](18-test-report.md) | 34 unit tests, smoke suite, security checks, untested gaps |
| 19 | [Content expansion](19-content-expansion.md) | 56 official papers catalogue, bulk import, 249-question labelled bank |
| 20 | [Platform features](20-platform-features.md) | Working login in demo + production, structured course lessons, pricing |
| 21 | [Live deployment](21-live-deployment.md) | https://prepvela.vercel.app, GitHub repo, Blob persistence, upgrade path |
| 22 | [Performance & videos](22-performance-and-videos.md) | State/request caching, skeletons, per-topic YouTube searches and examples |

## Implementation (Phase 2, in progress)

`src/lib/` — pure domain services (scoring, streak, validation, versioned exam config).
`supabase/migrations/0001_init.sql` — normalized schema + RLS + exam registry seed.
`src/app/api/` — `/api/v1`-shaped route handlers (currently unversioned paths).
`src/app/` — landing, onboarding, dashboard, syllabus, practice, CBT mock, results, analytics, exams, mentor.
`tests/` — unit tests for scoring, marking scheme, streaks, validation.

`NEXT_PUBLIC_DEMO_MODE=true` uses a clearly-labelled local file-backed adapter so the full journey runs without credentials; production uses **Vercel + Neon Postgres + Drizzle + Auth.js** (user-directed pivot from Supabase). See [DEPLOYMENT.md](../DEPLOYMENT.md) and [docs/15](15-production-readiness.md).

> Note: switching to production requires running the migration, provisioning Supabase/Vercel, and wiring the JWT-scoped Supabase client into the repository layer. This is the next integration step after Phase 2 validation.

## Source research sessions

- Product Research & Strategy agent — competitive report (full output in research session `ses_d9f18a163ffeU0Z4l5LPpcXJAe`).
- Examination Research agent — NEET dossier (`ses_d9f1888deffeqxQBlaeN4GummV`).
- Architecture agent — primary-source decision report (`ses_d9f1862f5ffeFhLXOghbAfrXCY`).
- Brand agent — provider-blocked; evaluation performed by lead with live RDAP queries.
- PYQ Research agent — in progress; findings to be appended on completion.

## Integration gates

G0 contract freeze → G1 data/RLS → G2 core journey → G3 CBT reliability → G4 intelligence → G5 NEET content → G6 AI → G7 quality → G8 release. See doc 06.

## Next action

Owner validates the decisions listed in the final response and in doc 04 §9 + doc 03 §12. Implementation begins **only after** that validation.
