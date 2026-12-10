# 08 — UI/UX Design System (Mobile-First)

> Design target: a thumbs-first, low-bandwidth, comfortable multi-hour study/exam experience. Desktop is a responsive expansion, not the primary design.

## 1. Design principles

1. Mobile-first: 360–430 px base widths; touch targets ≥44×44 px; thumb-reachable primary actions.
2. Clarity over density during exams; density allowed in review/analytics.
3. One primary action per screen; progressive disclosure for settings.
4. Instant feedback: optimistic UI for answers, with authoritative result after server submit.
5. Accessible by default: WCAG 2.2 AA, semantic HTML, keyboard/focus support, screen-reader labels, never color-only signals.
6. Offline-tolerant: visible sync status, graceful degraded states, no lost answers.

## 2. Design tokens

```
Colors (light / dark)
  primary      #2563EB / #60A5FA   (indigo-blue: trust, focus)
  accent       #7C3AED / #A78BFA   (violet: AI features)
  success      #16A34A / #4ADE80
  danger       #DC2626 / #F87171
  warning      #D97706 / #FBBF24
  surface      #FFFFFF / #0B1020
  surface-2    #F8FAFC / #121A2E
  text         #0F172A / #E6EDF7
  muted        #64748B / #94A3B8
  border       #E2E8F0 / #1E293B

Typography: Inter (UI), system fallback; tabular numerals for scores/timers.
  Scale: 12/13/14/16/18/20/24/30 px; line-height 1.4–1.6.
  Question stem: 16–17 px, line-height 1.6 for long reading.

Spacing: 4px base grid — 4,8,12,16,24,32,48.
Radius: 8 (sm), 12 (card), 16 (sheet/modal), 999 (pill).
Elevation: subtle shadows; dark mode uses borders + surface contrast.
Motion: 150–250 ms, respect prefers-reduced-motion.
```

## 3. Core components (shadcn/ui primitives customized)

| Component | Usage | Notes |
|---|---|---|
| `Button` | Primary/secondary/ghost/danger | 44px min height, loading + disabled states |
| `Card`, `CardHeader`, `CardContent` | Dashboard/stat blocks | Compact mobile variant |
| `Chip / Badge` | Subject, difficulty, source tag | Source tag visually distinct for `PYQ` vs `AI` |
| `ProgressRing`, `LinearProgress` | Syllabus/target progress | Animated, labelled, accessible |
| `QuestionCard` | Stem + figures + instructions | Whitespace for reading; zoomable images |
| `OptionRow` | A/B/C/D selection | Radio semantics, selected/correct/wrong states |
| `QuestionPalette` | Bottom sheet grid | Color legend: answered / not answered / marked / current |
| `ExamTimer` | Sticky header timer | Turns warning color at 10/5 min; server-authoritative |
| `MarkForReview` toggle | CBT review flag | Persistent across navigation |
| `StatTile` | Dashboard numbers | Tap → drill-down to records |
| `Chart` wrappers (heatmap, line, bar, donut) | Analytics | Responsive, tap for underlying records |
| `BottomNav` | Home / Practice / Tests / Analyze / Mentor | Fixed, safe-area inset |
| `Sheet`, `Dialog` | Palette, filters, explanations | Accessible focus trap |
| `SyncIndicator` | "Saved • just now" / "Syncing…" / "Offline — queued" | Trust signal for CBT |
| `EmptyState`, `ErrorBoundary`, `Skeleton` | Loading/failure states | No blank screens |

## 4. Navigation & key screens

```
Onboarding: welcome → account → profile → academic → exam select → targets → dashboard
Root (authed):
  Home/Dashboard        stats, streak, today's goal, resume session, weak topics
  Exams                 registry, exam info centre, select/switch exam profile
  Syllabus              subject → unit → chapter → topic tree + progress
  Practice              topic/chapter/PYQ/AI quiz/custom; quick presets
  Tests                 mock tests, sectional, PYQ simulation, daily challenge
  CBT runtime (fullscreen): timer, question, options, palette sheet, mark-for-review,
                           sync indicator, submit confirmation
  Results               score, breakdown, question review, explanations, retake
  Analyze               heatmap, accuracy, weakness, mistakes, history, streaks
  Mentor                chat (RAG), quick prompts ("what to study today")
  Planner               plan, tasks, revision schedule, manual edit
  Profile/Settings      account, preferences, targets, privacy, theme
  Admin (role-gated)    exams/approval, content review, users, audit, health
```

## 5. Screen-specific notes

- **Dashboard:** compact stat tiles first (streak, questions, accuracy, tests), then charts; every chart tap drills into filtered records. Independent per-exam selector at top — never mix exam stats.
- **CBT runtime:** fullscreen, no bottom nav; sticky timer; palette as bottom sheet; autosave indicator always visible; high-contrast mode; figure zoom; keyboard 1–4 optional; confirm-on-submit; auto-submit on server timer expiry with recovered state.
- **Results:** score hero → marks breakdown (+/-) → subject/chapter/topic/difficulty tabs → question-by-question review with correct answer + explanation + time spent + bookmark. Retake keeps history.
- **Mistakes:** one-click "Practice these again"; filters by subject/topic/repeated-wrong; unattempted section.
- **Heatmap:** GitHub-style contribution grid; tap a day → that day's sessions and attempts.
- **Mentor:** streaming replies; suggestions shown as actionable chips (generate quiz, open chapter); context indicator showing data used; privacy note.
- **Admin:** clear approval badges; diff view for syllabus changes; source citation panel; audit entry preview.

## 6. Performance budget

- First contentful paint < 1.5 s on 4G; CBT interactive < 2 s.
- JS bundle for CBT route < 200 KB gzipped initial; lazy-load charts and explanations.
- No list exceeds 50 rendered nodes without virtualization; images lazy + responsive `srcset`; WebP/AVIF.
- IndexedDB caches question batches for the active session only; purge on session end.
- Public pages statically served; personalized data fetched client-side after shell paint.

## 7. Accessibility & inclusivity

- Language selector (English + Hindi initially for NEET; extensible per exam config).
- Right-to-left ready token layer (future exams).
- Color + icon + text for all status signals; focus rings; skip links; labelled form fields.
- Reduced motion; adjustable text size in settings; high-contrast theme.

## 8. PWA

- Installable web app manifest; service worker caches shell + static reference content only (not personalized data); offline queue for answers; background sync when online; update prompt on new version.
