# Blockers, Limitations & Open Decisions

## Research limitations

| Item | Impact | Status / mitigation |
|---|---|---|
| `websearch` tool returned HTTP 402 for all queries | Competitor and brand research used direct `webfetch` + Bing RSS + Wikipedia; some claims flagged UNVERIFIED | Accepted; all unverified items labelled in docs 01/02 |
| Official NEET sites returned HTTP 403 | Retrieved via `r.jina.ai` text proxy and Bing; official PDF URLs cited | Accepted; doc 11 |
| **NEET 2027 pattern conflict** (OMR 200Q/3h20m website vs. CBT announcement) | Cannot choose a single "correct" pattern before Feb 2027 bulletin | Store all claims as versioned exam configs; owner activates; no guessing (docs 03/04/11) |
| Trademark databases not reachable | Brand recommendation cannot be trademark-cleared |rdap domain checks done; Class 09/41/42 searches mandatory before logo/launch (doc 02) |
| Brand research subagent provider-blocked | Lead performed brand evaluation directly with live RDAP queries | Completed |
| No 2027 NEET bulletin exists (expected Feb 2027) | Eligibility/fees/pattern for target year unconfirmed | Build config-driven; re-verify and publish new version when bulletin appears |
| PYQ legal availability | Officially machine-listed papers only for 2025 (52 variants) and 2026 (4 sets); older years unverified; PDFs are image-only | Doc 13: conservative scope, OCR + double-entry, provenance + final-key versioning; no fabrication |
| No Neon connection string supplied | Production SQL mode not live | App is deployed at https://prepvela.vercel.app using a private Vercel Blob-backed demo adapter; Neon adapter + drizzle migrations ready; set DATABASE_URL and NEXT_PUBLIC_DEMO_MODE=false to switch |
| Auth absent in demo mode | Real access control untested end-to-end | Schema RLS policies written; pgTAP tests + JWT client wiring required before production |

## Open decisions for owner (needed before Phase 2)

1. **Brand:** approve PrepVela (recommended) or keep EXAMORA despite taken `.com`/`.in` domains.
2. **NEET 2027 config:** which pattern is `active` before the Feb 2027 bulletin (recommend 2026 notified pattern active + labelled 2027-website simulation).
3. **Pricing:** approve free + ₹799 Core + ₹1,499 Pro annual (benchmarks in doc 01 §5).
4. **Languages at launch:** English + Hindi (13 total in NEET) — approve expansion order.
5. **Provisioning:** Supabase project, Vercel account, GitHub repo, LLM keys (server-side only), domain registration.
6. **Content scope:** number of PYQ years to pursue in MVP — recommend max verifiable, quality over count.

## Deferred requirements with alternatives (not silently skipped)

| Deferred | Alternative |
|---|---|
| Live proctored exams | Browser-first CBT simulator; integrity by design |
| Native mobile apps | Installable PWA |
| 50+ exams at launch | Registry + owner approval workflow; NEET first |
| Full 30+ year PYQ archive | Start with verified subset; add sourced years gradually |
| Guaranteed AI correctness | 8-stage validation + RAG + citations + human approval; uncertainty labeled |
| Institutional SOC2/audit procurement | Vercel Enterprise / Supabase Team when needed; own audit log meanwhile |
