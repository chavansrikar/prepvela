# 15 — Production Readiness & Deployment Status

## 1. Current status

- **Deploy-ready code:** Next.js 16 app, Neon production adapter, Auth.js credentials auth, Argon2id hashing, API route authorization, security headers, health endpoint, CI workflow, Drizzle migrations, seed script, Vercel config and deployment runbook (`DEPLOYMENT.md`).
- **Not deployed:** no Vercel token, GitHub token or Neon `DATABASE_URL` exists in this workspace. The final push requires either a Vercel token plus Neon connection string, or importing the GitHub repo in the Vercel dashboard with the three environment variables set.

## 2. Production vs demo

| Concern | Demo (`NEXT_PUBLIC_DEMO_MODE=true`) | Production (`false` + `DATABASE_URL`) |
|---|---|---|
| Data | `.data/demo.json`, 6 labelled expert sample questions | Neon Postgres via Drizzle (`src/lib/server/neon-store.ts`) |
| Auth | Fixed demo identity, no login | Auth.js JWT cookie, Argon2id passwords, `/signup`, `/login` |
| Ownership | Demo user | `currentUserId()` from session; all queries filtered by `user_id` |
| Questions | Code seed | `questions` table; load with `npm run seed` after migrations |
| Health | `mode: demo`, `database: not_configured` | `mode: production`, `database: ok` |

## 3. Files added for production

- `src/lib/server/schema.ts`, `drizzle/0000_init.sql`, `drizzle/0001_question_ids.sql`, `drizzle.config.ts`
- `src/lib/server/db.ts` (lazy Neon HTTP client), `neon-store.ts`, `store.ts` (adapter selector)
- `src/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `/api/auth/signup`, `/login`, `/signup`
- `src/lib/server/rate-limit.ts`, `src/app/api/health/route.ts`
- `scripts/seed.ts`, `vercel.json`, `.github/workflows/ci.yml`, `DEPLOYMENT.md`
- Security headers in `next.config.ts`

## 4. Verification in this workspace

- `npm run typecheck` — pass.
- `npm test` — 27/27 pass.
- `npm run build` — pass (26 routes).
- Demo smoke test after refactor: `/api/health` → demo/ok; `/login` and `/signup` → 200; session → sync → submit → **24/24**, stats → 6/6 attempts, 100% accuracy.

## 5. Remaining production work (honest gaps)

1. Run `npx drizzle-kit migrate` + `npm run seed` against a real Neon database.
2. Set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_DEMO_MODE=false`, `AUTH_TRUST_HOST=true` in Vercel.
3. Replace the in-memory signup limiter with Vercel WAF or Upstash Redis for multi-instance rate limiting.
4. Add Sentry/error reporting and Vercel Speed Insights.
5. Assign an owner role in Neon for the platform account.
6. Phase 3/4/5 features (AI generation, mentor RAG, planner, owner console, verified PYQ ingestion) remain to be built; they are not misrepresented as live.

## 6. Why GitHub Pages is not used

GitHub Pages cannot run API routes, authentication or database access. A static export would remove the core product. Vercel is the correct target for this architecture.
