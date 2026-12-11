# 21 — Live Deployment

## Production instance

- **Live URL:** https://prepvela.vercel.app
- **GitHub:** https://github.com/chavansrikar/prepvela
- **Vercel project:** `chavansrikars-projects/prepvela`
- **Deployment protection:** disabled (public access)
- **Storage:** private Vercel Blob store `prepvela-data` connected to the project; state is stored at `prepvela-state.json` and persists across serverless invocations.

## Environment variables in Vercel

- `NEXT_PUBLIC_DEMO_MODE=true` — uses the labelled local-demo data adapter (now Blob-backed on Vercel).
- `AUTH_SECRET` — generated random secret for Auth.js JWT sessions.
- `AUTH_TRUST_HOST=true`.
- `BLOB_STORE_ID`, `BLOB_WEBHOOK_PUBLIC_KEY` — injected automatically by the connected Blob store (OIDC credentials).

## Live verification performed (11 Dec 2026)

| Check | Result |
|---|---|
| `GET /` `/courses` `/pricing` `/papers` | 200 (public, no auth wall) |
| `GET /api/health` | `status: ok`, `mode: demo`, `database: not_configured` |
| Signup → CSRF → credentials sign-in → `/api/me` | user returned with id, name, role |
| Lesson completion → `/api/courses` | progress persisted across invocations via Blob |
| Mock session start | **180 questions** (notified NEET pattern) |
| Sync → submit | `totalScore 0 / maxScore 720` for blank answers; server-authoritative scoring |
| Duplicate submit | 409 `ALREADY_SUBMITTED` |
| Live `/api/questions` | paginated bank served from the deployed build |

## Why Blob rather than Neon right now

Neon could not be provisioned from the available CLI (only Blob and Global Config are creatable via `vercel storage create`), and no Neon connection string was supplied. Blob persistence makes the deployed product fully usable today, with honest labelling (`mode: demo` in `/api/health`). The Neon production adapter (`src/lib/server/neon-store.ts`, `drizzle/*.sql`) is already implemented.

## Upgrade to a real Neon database

1. Create a Neon project and copy the pooled `DATABASE_URL`.
2. Add it as a Vercel environment variable, set `NEXT_PUBLIC_DEMO_MODE=false`, and run `npx drizzle-kit migrate` + `npm run seed` against it.
3. Redeploy. `getStore()` switches automatically to the Neon adapter; `/api/health` will report `mode: production`, `database: ok`.

## Caveats

- Blob-backed state is a single JSON document; it is suitable for a demo/small cohort, not high-concurrency production. Blob writes can race under heavy concurrent load.
- Live AI calls still require `AI_API_KEY`; without it the AI lab uses labelled offline templates and the mentor is retrieval-only.
- Billing is display-only (`/pricing`).
