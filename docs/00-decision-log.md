# 00 — Major Decision Log

| # | Decision | Choice | Rationale | Owner approval needed? |
|---|---|---|---|---|
| D1 | Brand | **PrepVela** ("One journey. Every exam.") | `prepvela.com/.in/.io` unregistered; EXAMORA `.com`/`.in` both taken; exam-neutral, global, 3 syllables | **Yes** (trademark search before launch) |
| D2 | Service topology | Modular monolith + background jobs | Premature microservices add cost/latency; split only on measured triggers | No (architect decision) |
| D3 | Database/Auth | **Neon Postgres + Drizzle + Auth.js (JWT)** — user-directed pivot from Supabase | Faster serverless handling on Vercel; HTTP driver suits functions; Argon2id password hashing; ownership enforced in row-scoped queries | No |
| D4 | Rendering | Hybrid: SSG/ISR public, CSR interactive (CBT/dashboard) | Public pages free via CDN; CBT needs local state, no SSR of thousands of questions | No |
| D5 | CBT state | Local-first (React + IndexedDB) + controlled sync + server-authoritative score | Reliability under network loss; client scores never trusted | No |
| D6 | Exam model | Versioned metadata registry; all patterns as configs | Live NEET 2027 pattern conflict (180Q OMR vs 200Q/3h20m vs CBT announcement) — must not hardcode | No |
| D7 | NEET 2027 active config | Keep 2026 notified pattern active; offer 2027-website simulation labelled; await Feb 2027 bulletin | Only notified pattern is authoritative; no guessing | **Yes** |
| D8 | AI publishing | Async generation + 8-stage validation + human approval; RAG over verified content only | Hallucination/cost risk; OWASP LLM01/02/05/08/10 | No (policy) |
| D9 | PYQ policy | Source-linked, verification-staged, provenance shown; generated questions never labelled official | Trust moat; copyright and answer-key dispute risk | No |
| D10 | Multi-tenancy | RLS on every private table; 404 for foreign resources; immutable shared question bank | Cross-user leakage is critical risk; no per-user question duplication | No |
| D11 | Data access | Cursor pagination + virtualization + cached reference data + incremental aggregates | Performance/cost at 100k MAU | No |
| D12 | Pricing | Free + ₹799 Core + ₹1,499 Pro per year; published prices, one-click cancel | Testbook ₹799 benchmark; price honesty vs incumbents | **Yes** |
| D13 | Languages at launch | English + Hindi; extensible via exam config | NEET offers 13; vernacular depth under-served | **Yes** |
| D14 | Streak design | Non-punitive, configurable meaningful thresholds, timezone-aware, freeze tokens later | Avoid gamification backlash; no login-only counting | No |
| D15 | Hosting | Vercel Pro + GitHub + Supabase Pro; own audit_logs table | Vercel audit logs Enterprise-only; Supabase SOC2 Team+ | No |

## Decision status

- **Architecture-compatible:** D2–D6, D8–D11, D14, D15.
- **Awaiting owner sign-off:** D1, D7, D12, D13.
- **Reversible:** D1 before launch only; D7 per bulletin; D12/D13 anytime. **Hard to reverse:** D3, D5, D10 — validate carefully.
