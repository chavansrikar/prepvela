# 10 — Risk & Cost Assessment

> Rough figures are planning estimates (Dec 2026); validate against current vendor pricing before committing. Platform unit prices below were verified from vendor pages on 2026-12-10 by the Architecture agent; AI token prices are **unverified assumptions**.

## Research-validated cost table (Architecture agent, 2026-12-10)

Assumptions: 10 page views + ~5 API calls per MAU/month; ~10 AI interactions per active AI user at ~2k input + 500 output tokens; blended price **assumed** $1/1M input + $4/1M output; ~2 MB egress/MAU; one Supabase project.

| Line item | 1k MAU | 10k MAU | 100k MAU | Verified notes |
|---|---:|---:|---:|---|
| Vercel platform | $0–20 | $20 | $20–60 | Pro $20/seat + $20 credit; functions $0.60/1M after 1M; CDN $2/1M after 10M ([pricing](https://vercel.com/pricing)) |
| Supabase platform + compute | $0–25 | $25–35 | $35–135 | Free $0; Pro $25 incl. $10 compute credit; Small $15 / Medium $60 / Large $110 ([pricing](https://supabase.com/pricing)) |
| DB disk / egress / storage | ~$0 | ~$0–5 | ~$25–60 | Disk $0.125/GB after 8GB; egress $0.09/GB after 250GB; storage $0.0213/GB after 100GB ([pricing](https://supabase.com/pricing)) |
| Edge Functions overage | ~$0 | ~$0 | ~$0–10 | 500k Free / 2M Pro included, then $2/1M ([pricing](https://supabase.com/pricing)) |
| PITR / log drains (optional) | $0 | $0–100 | $100–220 | PITR $100/mo per 7 days; log drains $60/ea + usage ([pricing](https://supabase.com/pricing)) |
| AI tokens (**UNVERIFIED**) | ~$50–150 | ~$500–1,500 | ~$5,000–15,000+ | 80–95% of marginal cost at scale; 5–10× cheaper with small models/caching, 5–10× higher with frontier reasoning models |
| **Estimated total** | **~$50–200** | **~$550–1,600** | **~$5,200–15,500** | AI dominates; set hard caps |

**Uncertainty flags:** Vercel ISR read pricing ambiguous on fetched page; Supabase 100k MAU is exactly the Pro included boundary, then $0.00325/MAU; AI token prices not retrieved from a vendor pricing page; prices can change. Re-verify before budget commitment. AI Gateway BYOK is included on all Vercel plans and Supabase spend caps are on by default on Pro.

## 1. Risk register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Exam pattern/policy changes (e.g., NEET question count, syllabus) | High | High | Versioned configs; no hardcoding; re-verify sources each cycle; owner republish gate |
| R2 | Fabricated or wrong PYQs / answer keys | Medium | Critical | Source URLs + verification status + expert review; never digitize from memory; flag disputes; generated content separate |
| R3 | Copyright/takedown on PYQs | Medium | High | Prefer official NTA/NCERT sources; minimal excerpts; citation + provenance; takedown process; legal review |
| R4 | Cross-user data leakage | Low | Critical | RLS on every private table; 404 for foreign resources; automated authorization tests; audit logs |
| R5 | Lost answers during CBT/network loss | Medium | Critical | IndexedDB local state + periodic sync + idempotent submit + reconciliation; stress-test interruptions |
| R6 | AI hallucinations in questions/mentor | High | High | 8-stage validation; RAG over verified content only; human approval; model/provenance logged |
| R7 | Runaway AI/ infra cost | Medium | Medium | Async jobs, quotas, caching, rate limits, usage monitoring, budget alerts |
| R8 | RLS policy recursion / admin bypass | Medium | High | SECURITY DEFINER helper functions, policy tests, least privilege, owner-only gates |
| R9 | Performance collapse on large banks | Medium | Medium | Pagination, virtualization, indexes, cached reference data, no full-dataset downloads |
| R10 | Brand/trademark conflict | Medium | Medium | Domain + trademark searches before launch; fallback name ready |
| R11 | Streak demotivation / gaming | Medium | Low | Non-punitive design, configurable meaningful thresholds, timezone-aware, no login-only counting |
| R12 | Multi-exam scope creep | High | Medium | Registry-driven core; strict onboarding workflow; NEET-first MVP |
| R13 | Single-vendor dependency (Supabase/Vercel) | Medium | Medium | Keep domain logic portable; avoid vendor-specific query features where possible; data export path |
| R14 | Regulatory/privacy compliance (minors, DPDP Act India) | Medium | High | Data minimization, consent, parental flow consideration, retention policy, privacy docs |
| R15 | Agent integration conflicts | Medium | Medium | Contract freeze, isolated worktrees, lead-owned shared docs, integration gates |

## 2. Cost model (planning estimates, monthly USD)

Assumptions: Supabase Pro, Vercel Pro, moderate AI usage, pgvector storage. Figures are rough; verify current pricing.

| Item | 1k MAU | 10k MAU | 100k MAU | Notes |
|---|---|---|---|---|
| Supabase (DB + Auth + Storage) | $25–40 | $60–120 | $250–600 | Storage + egress scale with question media; RLS free |
| Vercel (hosting + functions) | $20–40 (Pro base) | $40–100 | $150–500 | Edge requests & function duration; static pages cheap |
| Postgres storage | ~$0–5 | $5–20 | $30–100 | Questions shared once; attempts dominate growth |
| AI generation (validated questions) | $30–80 | $100–300 | $500–2,000 | Cache aggressively; async; cheaper model for drafts |
| AI mentor (RAG chat) | $20–60 | $150–500 | $1,000–5,000 | Biggest variable; rate-limit; quotas per tier |
| Monitoring / error tracking | $0–30 | $30–60 | $60–150 | Free tiers initially |
| Domain / email / misc | $10–20 | $20–40 | $40–80 | — |
| **Estimated total** | **~$105–275** | **~$405–1,140** | **~$2,030–8,430** | Wide range driven by AI usage |

Cost controls:
- Static/ISR public pages → near-zero per-view cost.
- Shared immutable question bank → no per-user storage duplication.
- Incremental aggregates → no repeated full-history scans.
- Async AI jobs with quotas + caching of validated questions → avoid regenerating.
- Rate limiting and per-tier AI budgets.
- Budget alerts at 50/80/100% on each vendor.

## 3. Financing / monetization input to cost

- Freemium: free topic practice + limited mocks; paid subscription for full mocks, AI mentor, analytics, PYQ explanations.
- Suggested tiers (to validate in research): Free / Plus (~₹199–399 mo) / Pro (~₹499–999 mo); per-exam packs; annual discount; B2B institute licensing later.
- Target: gross margin positive at ~10k MAU if AI usage per free user is capped.

## 4. Go / no-go thresholds

- Security: zero critical findings in auth/RLS/result-access tests.
- Accuracy: 100% of published PYQs have source + verification status; sample audit ≥98% answer accuracy.
- Reliability: CBT answer loss rate < 0.1% under simulated network interruption; idempotent submit verified.
- Performance: mobile FCP < 1.5 s on 4G; CBT interactive < 2 s; API p95 < 300 ms for cached reads.
- Cost: projected monthly cost within budget at launch MAU; AI cost per active user capped.
