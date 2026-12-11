# 22 — Performance Fixes & Video Learning Layer

## 1. Why clicks felt slow

On Vercel, the demo adapter read its state from Blob on **every** serverless invocation. Each page navigation triggered several API calls (`/api/me`, `/api/courses`, `/api/stats`, …), each doing a network round-trip to Blob plus Auth.js session handling. With cold starts this felt sluggish.

## 2. Fixes applied

- **Server state TTL cache** (`src/lib/server/demo-store.ts`): state is cached in module memory for 15 s and refreshed on writes. Warm Vercel instances now serve repeated reads without a Blob round-trip.
- **Client request cache** (`src/lib/client/api.ts`): GET responses cached for 30 s with in-flight deduplication, so the header's `/api/me` and page fetches no longer duplicate requests. All mutations clear the cache; sign-out clears it too.
- **Loading skeletons** (`src/app/loading.tsx`): instant visual feedback while a route hydrates.
- **Static video library**: `/videos` imports the syllabus seed directly, so no extra API hop.

Live latency after the fix (warm/live build): `/api/stats` ~0.35 s, `/api/me` ~0.6 s, `/videos` ~0.9 s including cold start. Client caching removes most repeat calls entirely.

## 3. Video learning layer

- `/videos` — 50 notified units, grouped by subject, each with a one-tap YouTube search for NEET concept + real-life examples, plus official NTA Exam Prep Karo, NTA papers and NCERT textbook links.
- Lesson pages (`/courses/[unitId]`) now include a **Watch & relate** card: four curated YouTube searches per topic, **real-life connections** drawn from the labelled question explanations in that unit, and official resources.
- `GET /api/videos?unit=<id>` returns suggestions, examples and official links.
- **No fabricated video IDs**: we provide search links so learners land on real, current results. This avoids dead links and invented content.
- Live verification: `/api/videos?unit=phy_u3` → "Laws of Motion", 4 suggestions, 4 real-life examples, 3 official resources; `/videos` → 200.

## 4. Honest boundaries

Video suggestions are search links, not curated/embedded videos, because no verified video dataset or YouTube API key was supplied. If a YouTube Data API key is provided, the next step is verified channel/video embedding with thumbnails and duration.
