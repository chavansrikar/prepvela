# Deployment — Vercel + Neon Postgres

## Why Vercel, not GitHub Pages

GitHub Pages serves static files only. This product needs API routes, authentication, a database and server-authoritative scoring. A static export would remove the entire product. **Vercel** runs the Next.js app natively; **Neon** provides serverless Postgres with a HTTP driver suited to Vercel functions.

## Prerequisites

1. GitHub account (repo to hold source).
2. Vercel account (Hobby is enough to start; Pro for production traffic/analytics).
3. Neon account with a project (free tier is enough to start).
4. Local variables: `DATABASE_URL`, `AUTH_SECRET` (`openssl rand -base64 32`).

## 1. Provision Neon

- Create a Neon project `prepvela`, database `prepvela`.
- Copy the pooled connection string; it must include `?sslmode=require`.
- Keep it secret. Never prefix it with `NEXT_PUBLIC_`.

## 2. Apply migrations and seed sample content

```bash
npm install
export DATABASE_URL='postgresql://...'
npx drizzle-kit migrate
npm run seed
```

`drizzle/` contains the generated migration (`0000_init.sql`, `0001_question_ids.sql`). The seed inserts only clearly-labelled **expert sample questions** — never PYQs.

## 3. Run locally in production mode (optional verification)

```bash
export NEXT_PUBLIC_DEMO_MODE=false
export AUTH_SECRET="$(openssl rand -base64 32)"
export AUTH_TRUST_HOST=true
npm run dev
```

Visit `/api/health` → `{"status":"ok","mode":"production","database":"ok"}`.
Create an account at `/signup`, complete `/onboarding`, then use `/practice` and `/mock`.

## 4. Push to GitHub

```bash
git init
git add .
git commit -m "Phase 2: PrepVela core with Neon production adapter"
git branch -M main
git remote add origin https://github.com/<you>/prepvela.git
git push -u origin main
```

`gh` CLI can do this if authenticated: `gh repo create prepvela --public --source=. --remote=origin --push`.

## 5. Deploy to Vercel

**Dashboard (recommended, no token needed):**
1. Vercel → *Add New… → Project* → import the GitHub repo.
2. Framework preset: Next.js (auto-detected). Leave build command as `npm run build`.
3. Environment variables:
   - `NEXT_PUBLIC_DEMO_MODE` = `false`
   - `DATABASE_URL` = Neon pooled connection string
   - `AUTH_SECRET` = random 32-byte value
   - `AUTH_TRUST_HOST` = `true`
   - Optional: `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` (enables live model calls; without them the AI lab uses clearly-labelled offline templates and the mentor is retrieval-only)
4. Deploy. Each push to `main` deploys automatically.

**CLI (if you have a token):**
```bash
npm i -g vercel
vercel login
vercel link
vercel env add DATABASE_URL production
vercel env add AUTH_SECRET production
vercel env add NEXT_PUBLIC_DEMO_MODE production
vercel env add AUTH_TRUST_HOST production
vercel --prod
```

## 6. Post-deploy verification

| Check | Expected |
|---|---|
| `GET /api/health` | `status: ok`, `mode: production`, `database: ok` |
| `/signup` → `/onboarding` → `/dashboard` | Account creation and profile persistence work |
| `/practice` | Questions load from Neon (not sample seed in code) |
| `/mock` → submit → `/results/:id` | Score calculated server-side, result persisted |
| Second submit of same session | HTTP 409 |
| `/api/stats` while signed out | HTTP 401 (no cross-user access) |

## 7. Production hardening checklist

- [ ] Neon connection uses pooled endpoint; connection limit respected.
- [ ] Vercel WAF rate limits on `/api/auth/*`, `/api/attempts`, `/api/sessions/*`.
- [ ] Ownership enforced by `currentUserId()` on every private route (already wired).
- [ ] Argon2id password hashing; `AUTH_SECRET` rotated if exposed.
- [ ] Security headers set in `next.config.ts` (already wired).
- [ ] Enable Vercel Speed Insights / log drains; add error reporting (Sentry) before scale.
- [ ] Replace in-memory signup limiter with Upstash Redis or Vercel WAF in multi-instance production.
- [ ] Add owner role assignment in Neon: `update users set role='owner' where email='...'`.
- [ ] PYQ ingestion only via owner-approved workflow (docs/13).

## 8. Cost controls

- Neon free tier → paid as compute/storage grow; queries are pooled and indexed.
- Vercel Hobby → Pro ($20/seat) when commercial traffic arrives.
- AI features are deferred; when enabled, use async jobs, quotas and hard spend caps (docs/10).

## 9. Rollback

Vercel keeps every deployment: *Deployments → … → Promote to Production*. Database rollbacks use the previous migration state; never delete `exam_results` or `question_attempts`.

## Current blocker in this workspace

No Vercel token, GitHub token, or Neon `DATABASE_URL` is present in this environment, so the live deployment could not be executed here. Everything is deploy-ready: migrations, production adapter, auth, CI workflow and this runbook. Provide credentials (or import the repo in the Vercel dashboard) to complete the final push.
