# 20 — Full Platform Features (Course-Style Experience)

## 1. Authentication now works in every mode

- **Production:** Auth.js credentials (JWT cookie) against Neon with Argon2id hashes, `AUTH_SECRET`, rate-limited signup.
- **Local demo:** the same Auth.js flow backed by the file-backed user store, with a development-only secret. You can create an account at `/signup`, sign in at `/login`, and sign out from the header. Anonymous demo access still works for quick evaluation.
- Header shows the signed-in user and a sign-out control; `currentUserId()` prefers the session and falls back to the demo identity.
- Verified live: signup → CSRF → credentials sign-in → `/api/me` returns the user; lesson completion persists against that user id.

## 2. Structured course layer

- `/courses` — "NEET UG — Complete Foundation" course spanning all 50 notified syllabus units across Physics, Chemistry, Botany and Zoology, with overall progress ring and subject tabs.
- `/courses/[unitId]` — lesson page with learning objectives, key points derived from the labelled question-bank explanations, related practice questions, official NTA/NMC syllabus link, and a completion toggle.
- `GET /api/courses`, `GET /api/courses/[unitId]`, `POST /api/courses/[unitId]/complete` — owner-scoped progress via `currentUserId()`.
- Drizzle table `lesson_progress` (`drizzle/0004_lessons.sql`) plus demo adapter.

## 3. Rest of the platform (all reachable with login)

Dashboard (streak, next-best-action, activity, results), syllabus tree, course lessons, 249 labelled questions in six formats, topic practice, 56 official past-paper links, CBT mocks with autosave/recovery, full result review, mistake repository, planner, AI question lab with validation + owner approval, grounded mentor, owner console with verified PYQ ingestion, transparent pricing.

## 4. Pricing honesty

`/pricing` publishes Free / ₹799 Core / ₹1,499 Pro with feature lists. A visible note states billing is **not connected** in this build — no fake checkout.

## 5. Verification

`npm run typecheck` ✅ · `npm test` **41/41** ✅ · `npm run build` ✅ · `npm run test:smoke` ✅ (now also checks `/courses`, `/pricing`, `/papers`). Live auth + course-progress flow verified over HTTP as described above.

## 6. Honest boundaries

Live classes, faculty, video production, native apps, payments and proctoring are not built; they are explicitly out of scope rather than faked. The platform is a self-study preparation system with verified content and honest analytics.
