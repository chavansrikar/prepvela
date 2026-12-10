# 04 — System Architecture

> Status: Implementation in progress. Owner: Lead Architect / Integration Controller.
>
> **Production pivot (user-approved):** Supabase is replaced by **Vercel + Neon Postgres + Drizzle ORM + Auth.js (JWT)** for faster serverless handling. The modular monolith, rendering strategy, local-first CBT, RLS-style ownership enforcement and human approval gates remain unchanged. `supabase/migrations/0001_init.sql` is retained as a design reference; the executable production schema is `drizzle/0000_init.sql` + `drizzle/0001_question_ids.sql`. Ownership in Neon is enforced in the API layer via `currentUserId()` (demo user in local mode, Auth.js session in production), with row-scoped Drizzle queries throughout.

## 1. Architectural principles

1. **Exam-independent core.** No table, component, or scoring function may hardcode NEET. NEET UG is the first *configuration*, not a special case.
2. **Modular monolith first.** One Next.js application with clearly bounded modules. Split into separate services only when a measured workload justifies it (e.g., AI generation off the request path).
3. **Client state for interaction, server truth for results.** The browser owns transient CBT/practice state; the backend is the only authority for scores and progress.
4. **Shared immutable content, per-student events.** Question content is stored once; attempts/responses are per-student rows. Never duplicate question banks per user.
5. **Privacy by default (RLS).** Students can only read/write their own data; published reference content is read-only to all authenticated users.
6. **Cost-conscious rendering.** Static/ISR for public pages; client rendering for interactive modules; paginated, cached data access.
7. **Human approval gates.** Research agents prepare; only the owner publishes exams, syllabus versions, and content.

## 2. High-level architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│  CLIENTS                                                              │
│  Mobile-first PWA (Next.js App Router)  │  Public info pages (SSG/ISR)│
│  React + TypeScript + Tailwind + shadcn/ui                           │
│  ├─ CSR: CBT engine, dashboards, question palette (IndexedDB state)   │
│  └─ SSG/ISR: exam info, syllabus, PYQ catalog, blog                   │
└───────────────┬──────────────────────────────────────────────────────┘
                │ HTTPS / JSON (versioned /api/v1)
┌───────────────▼──────────────────────────────────────────────────────┐
│  APPLICATION (modular monolith, Next.js route handlers)               │
│  middleware: auth, RBAC, rate-limit, validation(Zod), audit, cache    │
│  ┌─────────┬──────────┬───────────┬────────────┬──────────┬────────┐  │
│  │identity │ exams    │ curriculum│ questions  │assessment│learning│  │
│  │profiles │ registry │ syllabus  │ bank + PYQ │ CBT/sess │stats   │  │
│  └─────────┴──────────┴───────────┴────────────┴──────────┴────────┘  │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │ domain services (pure TS, unit-tested): scoring, marking schemes,│  │
│  │ streak calc, validation rules, plan generation                   │  │
│  └─────────────────────────────────────────────────────────────────┘  │
└───────┬───────────────────────────────┬──────────────────────────────┘
        │ Supabase client (RLS)          │ provider-independent AI adapter
┌───────▼───────────────────────────┐   ┌▼──────────────────────────────┐
│ DATA LAYER                        │   │ AI LAYER                       │
│ Postgres (Supabase) + RLS         │   │ LLM gateway (Vercel AI SDK /   │
│ Auth + Storage + pgvector         │   │ LiteLLM-style abstraction)     │
│ shared question bank, events,     │   │ structured outputs (Zod), RAG  │
│ aggregates, audit_logs            │   │ over verified content, 8-stage │
└───────┬───────────────────────────┘   │ validation pipeline            │
        │                               └───────────────────────────────┘
┌───────▼──────────────────────────────────────────────────────────────┐
│ BACKGROUND JOBS (Edge Functions / pg_cron / Vercel Cron)             │
│ incremental aggregation, AI generation/validation, cache warming,    │
│ streak recalculation, notification digests, retention cleanup         │
└──────────────────────────────────────────────────────────────────────┘
```

## 3. Rendering strategy (cost & performance decision)

| Surface | Strategy | Reason |
|---|---|---|
| Exam information centre, eligibility, registration, counselling | SSG + ISR (`revalidate`) | Public, changes rarely, CDN-served, zero DB cost per view |
| Syllabus navigation (read-only tree) | SSG/ISR + cached JSON | Shared reference content |
| PYQ catalog (metadata only) | SSG/ISR | Question bodies fetched on demand |
| Student dashboard | CSR with server-provided initial shell | Personalized but highly interactive; avoid SSR on every interaction |
| CBT / practice engine | Fully CSR + IndexedDB + controlled sync | Must survive network loss; no SSR of thousands of questions |
| Admin console | CSR, auth-gated | High interactivity, low traffic |
| AI mentor | CSR streaming | Streaming UX; server holds context assembly |

Rules: never load full question banks into the browser; paginate (cursor-based, 20–50 items); virtualize long lists; cache reference data with ETags + `stale-while-revalidate`; batch attempt writes every ~5–10 s or on question change.

## 4. Module boundaries

Each module owns its tables, services, and API routes. Cross-module calls go through typed service interfaces, never direct table access.

- **identity** — auth bootstrap, profiles, preferences, roles (see 05 for tables).
- **exams** — exam registry, versions, configurations, eligibility, official sources, announcements; implements the owner-controlled onboarding workflow.
- **curriculum** — syllabus trees, version diffing (added/removed topics), NCERT references.
- **questions** — banks, PYQs, answer keys, validation logs, provenance, search/filter.
- **assessment** — test definitions, exam sessions, responses, authoritative result calculation, analytics.
- **learning** — attempt history, mistakes, bookmarks, progress, daily activity, streaks, study plans.
- **ai** — generation, validation pipeline, RAG retrieval, mentor conversations, recommendations.
- **admin** — approvals, content review, audit logs, system settings, usage monitoring.
- **platform** — shared middleware, error envelope, rate limiting, logging, config, feature flags.

## 5. Cross-cutting concerns

- **Auth/authorization:** Supabase Auth (JWT). Middleware verifies session; RLS enforces row ownership; admin actions re-checked server-side via `user_roles`. Admin functions use `SECURITY DEFINER` carefully to avoid RLS recursion.
- **Validation:** Zod schemas shared between client and server (single source of truth). All inputs validated at the edge.
- **Idempotency:** Session submit and batch-attempt endpoints accept an `Idempotency-Key`; server stores processed keys to prevent double scoring.
- **Versioning:** `/api/v1/...`. Exam/syllabus versions are immutable once published; correctionscreate a new version.
- **Observability:** structured logs, `audit_logs`, health endpoint, error tracking (Sentry-compatible), metrics for result-calculation latency and sync conflicts.
- **Rate limiting:** per-user and per-IP; stricter on AI generation and auth endpoints.
- **Time zones:** store UTC timestamps; store `daily_activity.date` in the student's configured time zone (computed server-side from profile).

## 6. CBT reliability model

1. Client starts session → server creates `exam_sessions` row with `ends_at`, returns server time offset.
2. Answers written to IndexedDB immediately; queued to `/api/v1/sessions/:id/sync` every 5–10 s with `sync_version`.
3. Server upserts `student_responses` with optimistic concurrency on `sync_version`; returns conflicts for reconciliation.
4. On reconnect, client replays queued operations; server discards stale versions.
5. Submit: client sends final `Idempotency-Key`; server recomputes score from canonical question answers using the version's marking scheme, writes `exam_results` + analytics in one transaction. Client score is never trusted.
6. Timer authority is server `ends_at`; client displays countdown but auto-submit is enforced server-side.

## 7. Multi-exam extensibility

- `examinations` + `examination_versions` + `examination_configurations` (JSONB pattern/marking/question config) drive all rendering and scoring.
- Adding an exam = inserting metadata + curriculum + questions through the approval workflow. No code changes.
- Each student–exam pair has independent progress, attempts, targets, analytics (keys include `exam_id`).

## 8. Major decisions to validate (see §9 summary)

1. Modular monolith vs. microservices → **monolith**.
2. Supabase Postgres + RLS vs. alternatives → **Supabase**.
3. App Router with SSG/ISR for public, CSR for interactive → **hybrid**.
4. IndexedDB + periodic sync vs. pure server state → **local-first CBT**.
5. AI generation as background job with approval gate → **async, never synchronous publish**.
6. Cursor pagination + virtualization → **mandatory**.
7. Brand name → pending brand report (§02).
8. NEET pattern (180 vs 200 questions) → pending examination research (§11); config must accommodate both.

## 9. Decision summary

| # | Decision | Choice | Reversible? |
|---|---|---|---|
| D1 | Service topology | Modular monolith | Yes, later split |
| D2 | Database/Auth | Supabase Postgres + Auth + RLS | Costly to change |
| D3 | Rendering | Hybrid SSG/ISR + CSR | Easy per-route |
| D4 | CBT state | Local-first + sync | Hard to change later |
| D5 | AI publishing | Async + human approval | Policy, keep |
| D6 | Data fetching | Paginated + cached | Easy |
| D7 | Multi-tenancy | RLS + shared content | Hard to change later |

---

## 10. Research-validated refinements (Architecture agent, 2026-12-10)

Primary-source findings that sharpen the decisions above:

- **Next.js App Router confirmed** for UI + API + edge; Server Components for public/catalog pages, Client Components for CBT and dashboards. ISR via `generateStaticParams` + App Shell for dynamic params; PPR/static shell + Suspense streaming for personalized pages. Sources: [Server/Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components), [Caching/PPR](https://nextjs.org/docs/app/getting-started/caching), [ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration), [Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route).
- **Route Handlers + Server Actions** are the backend surface; long AI jobs must move off the request path (`maxDuration` bounded), to Supabase Edge Functions / Vercel Functions. Source: [Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route), [Edge Functions](https://supabase.com/docs/guides/functions).
- **Split trigger:** only when ≥2 of — distinct scaling profile, distinct deploy cadence/team, compliance boundary, function-duration limit hit, measured bottleneck unfixable by cache/queue.
- **Supabase RLS is defense-in-depth inside Postgres**, but correctness is ours: tables without RLS in exposed schemas are open to any granted role, and adding policies does NOT revoke grants. Required migration baseline: `enable row level security`, `revoke all ... from anon, authenticated`, minimal `grant`, one policy per operation with explicit `to <role>`. Sources: [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Securing your API](https://supabase.com/docs/guides/api/securing-your-api).
- Wrap `auth.uid()` as `(select auth.uid())` in policies; index policy-filter columns; use `security definer` helpers in a non-exposed `private` schema with `set search_path = ''` to avoid recursion; roles belong in `app_metadata` (not user-editable `user_metadata`) via a Custom Access Token Hook. Sources: [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [RBAC](https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac).
- **AI abstraction:** Vercel AI SDK (TS) with Zod structured outputs (`Output.object/array`), provider swapping via a standardized model spec, plus Vercel AI Gateway for BYOK/fallback/spend caps. LiteLLM only for Python/offline-eval or routing gateway later. Sources: [AI SDK structured data](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data), [Providers](https://ai-sdk.dev/docs/foundations/providers-and-models), [Vercel pricing](https://vercel.com/pricing).
- **OWASP controls:** prompt injection is LLM01:2025 and RAG does not fully mitigate it. Treat retrieved chunks/uploads as untrusted, expose no privileged tools, validate deterministically, human-approve, redact PII, set hard spend caps. Sources: [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), [OWASP Top 10](https://genai.owasp.org/llm-top-10/).
- **Performance patterns:** IndexedDB for significant structured client data ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)), TanStack Virtual for 10k+ rows ([docs](https://tanstack.com/virtual/latest/docs/introduction)), cursor pagination + RLS-aware indexes.
- **Hosting:** Vercel Pro ($20/seat, $20 included credit) + Supabase Pro ($25, 100k MAU included) + GitHub; upgrade Supabase compute/PITR as MAU grows; Supabase Team ($599/mo) only when SOC2/SSO/SLA needed. Sources: [Vercel](https://vercel.com/pricing), [Supabase](https://supabase.com/pricing).
- **Audit logs:** Vercel audit logs are Enterprise-only and Supabase platform audit logs Team+, so our own append-only `audit_logs` table is mandatory.
