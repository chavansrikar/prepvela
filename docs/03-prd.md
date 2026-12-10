# 03 — Product Requirements Document (PRD)

**Product:** PrepVela *(recommended name, pending owner sign-off — see doc 02)*
**Working tagline:** "One journey. Every exam."
**Version:** 1.0 — draft for architecture validation
**Date:** 10 Dec 2026
**First release:** NEET UG (India). Architecture must support additional exams via configuration + approval, not code changes.

---

## 1. Problem statement

Exam preparation is a high-stakes, high-volume market with low trust:

- NEET UG 2026 had **~2.28M registered / ~2.0M appeared** candidates ([source](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate))).
- BYJU'S valuation collapsed to ~zero with insolvency proceedings and Unacademy was acquired by upGrad for ~$206M in Sept 2026 ([BYJU'S](https://en.wikipedia.org/wiki/Byju%27s), [Unacademy](https://en.wikipedia.org/wiki/Unacademy)).
- NEET 2026 was cancelled after a paper leak and reconducted on 21 June 2026; answer keys were challenged and finalised, with questions dropped/bonused ([NTA 2026 bulletin](https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf), [final key](https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/20260716131467523.pdf)).
- **Format discontinuity:** NTA's website lists 200 questions / 3h20m / 180 answered for 2027 while the then Education Minister announced a move to fully CBT from 2027 — the two conflict and no 2027 bulletin existed as of 10 Dec 2026 ([NTA exam page](https://www.nta.gov.in/exams/neet/), [The Hindu](https://www.thehindu.com/education/neet-ug-paper-leak-row-exam-to-go-fully-computer-based-from-next-year-says-education-minister-pradhan/article70981929.ece)).

Candidates therefore need: **verified content with provenance, a faithful CBT experience, an honest progress record, and one identity that persists across exams** — none of which any single incumbent provides (see doc 01 gap analysis).

## 2. Vision & product principles

**Vision:** A universal, AI-powered examination preparation ecosystem in which a candidate's entire journey — profile, syllabus, verified questions, attempts, feedback and plan — lives in one extensible, trustworthy system.

1. **Verification over volume.** Publish fewer PYQs, all source-linked and audited; never fabricate.
2. **Honest measurement.** Streaks and mastery count deliberate work, not logins or minutes.
3. **Exam-independent core.** Every exam is metadata + content, never code.
4. **Human authority.** Agents prepare; the owner publishes.
5. **Mobile-first, low-cost, fast.** No wasted server work, no lost answers.

## 3. Target users & personas

| Persona | Needs | Primary flows |
|---|---|---|
| **NEET aspirant (Class 11/12, dropper, self-study or coaching-assisted)** | Eligibility clarity, NCERT-mapped syllabus, PYQs with answers, realistic mocks, weak-area feedback, plan | Onboarding, info centre, syllabus, practice, CBT, results, mistakes, planner, mentor |
| **Multi-exam candidate** (NEET + CUET/JEE/MCAT) | Independent progress and stats per exam; shared identity | Multiple exam profiles, per-exam dashboards |
| **Content reviewer / researcher** | Verify sources, validate AI questions, audit keys | Review queues, validation reports |
| **Owner / super admin** | Control exam publication, syllabus versions, content, roles, settings | Approval centre, audit log, system health |

Accessibility: English + Hindi first (expandable per exam config); low-bandwidth; mobile primary; dark/light.

## 4. Goals & success metrics

| Goal | Metric (beta → public) |
|---|---|
| Trust in content | 100% published PYQs with source URL + verification status; ≥98% sampled answer accuracy |
| Exam readiness | ≥3 full CBT mocks per active user/month; measurable accuracy lift on repeated topics |
| Retention | 4-week retention ≥35% |
| Reliability | CBT answer-loss <0.1% under network interruption; idempotent submit verified |
| Performance | Mobile FCP <1.5 s on 4G; CBT interactive <2 s; cached API p95 <300 ms |
| Economics | AI cost per active user capped; projected cost within budget at launch MAU |
| Extensibility | Second exam added through workflow with **zero application code changes** |

## 5. Scope

### 5.1 In scope for first release
- Accounts, profiles, preferences, multiple exam profiles.
- NEET UG information centre, versioned syllabus, verified PYQ repository, mock tests.
- Topic/chapter/PYQ/AI/custom practice; full-length CBT; results & analytics.
- Attempt history, mistake repository, streaks, planner, AI quiz generation, AI mentor.
- Owner-controlled exam onboarding and content publication; role separation; audit logs.
- Mobile-first PWA responsive web; English + Hindi.

### 5.2 Explicitly out of scope for v1
Live classes, faculty marketplace, video production, offline centres, proctored live exams, admissions/counselling lead-gen, native mobile apps, 50-exam coverage, "30,000 PYQs" claims, score guarantees, EMI/sales-led pricing.

## 6. Functional requirements

Priority: **P0** = first release, **P1** = fast follow, **P2** = later.

### FR-1 Identity & profiles (master prompt §5)
| ID | Requirement | Pri |
|---|---|---|
| FR-1.1 | Register/login; unique student ID; minimal PII; optional phone/DOB/photo; language/country/state/timezone | P0 |
| FR-1.2 | Academic profile: level, class/year, stream, school (optional), preparation mode (self/coaching/dropper), start date, daily targets, preferred time | P0 |
| FR-1.3 | Multiple independent exam profiles: syllabus, progress, test history, scores, targets, analytics, plans — never mixed across exams | P0 |
| FR-1.4 | Preferences: theme, language, notifications, meaningful-activity thresholds | P0 |

### FR-2 Examination registry & onboarding (§10)
| ID | Requirement | Pri |
|---|---|---|
| FR-2.1 | Metadata-driven exam registry: code, category, country, subjects, versions, pattern, marking, duration, question config, eligibility, registration info, status | P0 |
| FR-2.2 | Versioned configurations; changes create new immutable version | P0 |
| FR-2.3 | Owner-only onboarding workflow: request → research → syllabus → papers → AI config → QA report → owner approve/reject → publish. No agent can publish | P0 |
| FR-2.4 | Support multiple countries, patterns, marking schemes, question types, syllabus structures, languages, durations | P0 (design) / P1 (second exam proof) |

### FR-3 NEET UG information centre (§11)
| ID | Requirement | Pri |
|---|---|---|
| FR-3.1 | Static info pages: intro, eligibility, registration, documents, application steps, pattern, marking, admit card, exam rules, answer key, results, counselling, admission — each with official source citations | P0 |
| FR-3.2 | Answer-key versioning (provisional → final), challenge/bonus/dropped-question handling as first-class data | P1 |
| FR-3.3 | Announcements feed from official sources | P1 |

**NEET pattern handling (critical):** the system must represent **multiple simultaneous pattern claims** without guessing:
- `NEET_UG_2026` (formally notified): 180 MCQs (45 Phy/45 Chem/90 Bio), 720 marks, 180 min, OMR, +4/−1/0, 13 languages.
- `NEET_UG_2027` (NTA website statement, 16 Sep 2026): 200 questions, 3h20m, "candidate answers 180", 720 marks, "+4/−1/0", paper-based; **unexplained phrase**.
- CBT-from-2027: ministerial announcement — treated as unconfirmed until the Feb 2027 bulletin.
Each is a separate `examination_version` with its own config; only owner-approved versions become active. Mock tests declare which version they simulate. This is exactly why the core is config-driven.

### FR-4 Syllabus & curriculum (§4, §11)
| ID | Requirement | Pri |
|---|---|---|
| FR-4.1 | Hierarchy Exam → Subject → Unit → Chapter → Topic → Subtopic; 2026 structure: Physics 20 units, Chemistry 20 units, Biology 10 units (tested as Botany+Zoology) | P0 |
| FR-4.2 | Multiple syllabus versions; diff of added/removed topics; NCERT references and objectives where reliable | P0/P1 |
| FR-4.3 | Chapter-wise and topic-wise navigation with progress | P0 |

### FR-5 Question bank & PYQs (§3, §7, §11, §12)
| ID | Requirement | Pri |
|---|---|---|
| FR-5.1 | Central shared immutable bank; fields: year, exam session (main/re-exam), paper/set code, shift, language, subject, chapter, topic, question, options, answer, key version (provisional/final), explanation origin, source URL + SHA-256, verification status | P0 |
| FR-5.2 | Clearly separate `official_pyq`, `expert_authored`, `ai_generated`; never mislabel generated content | P0 |
| FR-5.3 | Full-paper attempts and individual question practice; paginated/filterable search | P0 |
| FR-5.4 | Validation logs for every generated question (8 stages) + approval state | P0 |
| FR-5.5 | Historical answer-key variants and dispute flags | P1 |

### FR-6 CBT engine (§9)
| ID | Requirement | Pri |
|---|---|---|
| FR-6.1 | Full-length, sectional, chapter, topic, PYQ-simulation, custom, daily and AI-generated tests | P0 |
| FR-6.2 | Realistic CBT: timer, palette, mark-for-review, section tabs, question navigation, positive/negative marking per version config | P0 |
| FR-6.3 | Local-first state (React state + IndexedDB), periodic sync, recovery after interruption, conflict reconciliation | P0 |
| FR-6.4 | Server-authoritative final score, idempotent submit, server-enforced auto-submit at `ends_at` | P0 |
| FR-6.5 | Never load thousands of questions at once; paginate + lazy load + virtualize | P0 |

### FR-7 Attempts, analytics & streak (§6, §7, §8, §14)
| ID | Requirement | Pri |
|---|---|---|
| FR-7.1 | Record every attempt with all fields listed in master prompt §7, including source type, time, difficulty, previous-attempt count, explanation viewed, bookmark | P0 |
| FR-7.2 | Unique questions attempted vs. total attempts; first-attempt and repeated-attempt accuracy | P0 |
| FR-7.3 | Dashboard: all stats and interactive visualizations in §6; chart tap drills into records | P0 |
| FR-7.4 | Mistake/unattempted repository; repeated-mistake tracker; one-click practice of wrong questions | P0 |
| FR-7.5 | Timezone-aware streak with configurable meaningful-activity thresholds, freeze/recovery tokens, non-punitive; no login/visit counting | P0 (core) / P1 (freeze) |
| FR-7.6 | Full result history retained on retake; subject/chapter/topic/difficulty breakdown, +/− marks, time analysis, comparison | P0 |

### FR-8 AI quiz generation & mentor (§12, §13)
| ID | Requirement | Pri |
|---|---|---|
| FR-8.1 | Customizable generation: exam, subject, chapter, topic, count, difficulty, formats, time, include PYQ/AI/weak-only; presets 10/20/30/50/100 | P0 |
| FR-8.2 | 8-stage validation: syllabus relevance, factual/answer correctness, option validation, ambiguity, duplicate, difficulty, explanation; store model/date/result/refs/approval | P0 |
| FR-8.3 | Async generation jobs; review + approval before publish; rate limits and spend caps | P0 |
| FR-8.4 | Mentor: profile-aware, RAG over verified content only, citations, refusal outside corpus, privacy-minimized context, streaming chat | P1 |

### FR-9 Planner (§15)
| ID | Requirement | Pri |
|---|---|---|
| FR-9.1 | Constraints: target exam/date, daily hours, available days, subject preferences, level, completed/weak chapters, revision frequency | P1 |
| FR-9.2 | Generated daily/weekly/monthly tasks, revision cycles, practice targets, mock schedule; user editable; updates from performance | P1 |

### FR-10 Admin & security (§16, §21)
| ID | Requirement | Pri |
|---|---|---|
| FR-10.1 | Owner dashboard: exam management/approval, syllabus, papers, questions, AI review, answer keys, users, roles, announcements, analytics, subscription config, AI usage, health, audit | P0 |
| FR-10.2 | Mandatory human approval for new exams, publication, major syllabus updates, verified papers; enforced server-side | P0 |
| FR-10.3 | RLS/RBAC, server authorization, validation, rate limiting, audit logs, key hygiene, privacy-minimized AI | P0 |

### FR-11 UX & delivery (§17, §18, §20)
| ID | Requirement | Pri |
|---|---|---|
| FR-11.1 | Mobile-first responsive, touch-friendly, dark/light, accessible (WCAG AA), installable PWA, offline-tolerant | P0 |
| FR-11.2 | Static/ISR public pages, CSR interactive modules, lazy loading, pagination, caching, IndexedDB, background sync | P0 |

## 7. Key user journeys

1. **New NEET learner:** register → profile (Class 12, dropper, Hindi, target 650) → select NEET UG 2027 → read eligibility/registration → explore syllabus → take diagnostic quiz → view dashboard → follow plan → daily practice → full mock → review mistakes → mentor explains weak topic.
2. **PYQ practice:** choose year 2023 → subject Physics → chapter Laws of Motion → answer questions → see explanation + source → bookmark → later one-click revise wrong ones.
3. **CBT mock:** start 180-question mock → answer with palette + mark-for-review → network drops, answers saved locally → reconnect, reconciled → submit → server-calculated result → review question by question → retake creates new result, old preserved.
4. **Multi-exam learner:** add CUET profile → separate syllabus, targets, scores, analytics; dashboard selector never mixes data.
5. **Owner:** review new exam onboarding report → reject/request changes → approve → publish content version → audit entry recorded.

## 8. Non-functional requirements

- **Performance:** doc 08 budgets; cursor pagination; no full-dataset downloads; incremental aggregates.
- **Accuracy:** versioned official sources; no fabricated PYQs; answer-key provenance; server-authoritative scoring.
- **Security/privacy:** doc 04/05/07 controls; RLS on all private tables; 404 for foreign resources; no keys in frontend; DPDP-conscious data minimization.
- **Cost:** doc 10 budgets and caps; AI async + cached + quota-limited.
- **Reliability:** idempotency keys; conflict reconciliation; retention of historical results.
- **Compatibility:** modern mobile/desktop browsers; PWA; English/Hindi.

## 9. Dependencies & assumptions

- Supabase project, Vercel account, GitHub repo, LLM provider keys (server-side only) provisioned by owner.
- Official NEET 2027 bulletin (expected Feb 2027) may change pattern — config must be updated through approval workflow, not code.
- Domain `prepvela.com/.in/.io` secured and trademark cleared before public launch (doc 02).
- PYQ sources legally usable; takedown process defined (doc pending PYQ research).

## 10. Out-of-scope items with alternatives (documented, not silently skipped)

| Requirement not fully deliverable in v1 | Alternative |
|---|---|
| Complete 30+ year NEET PYQ repository | Start with maximum verifiable set; add years only with source + verification; never fabricate |
| Live proctored exams | Browser-first CBT simulator; integrity via design, not proctoring |
| Every exam type at launch | Registry + owner approval workflow; NEET first, JEE/CUET/MCAT later |
| Native mobile apps | Installable PWA with offline-tolerant CBT |
| Guaranteed AI factual accuracy | Validation pipeline + RAG + citations + human approval; clearly labeled uncertainty |

## 11. Acceptance criteria traceability

Maps to master prompt §24: auth (FR-1.1), profile (FR-1.2), independent exam profiles (FR-1.3), NEET portal (FR-3), syllabus (FR-4), searchable bank (FR-5), topic practice (FR-5/6), PYQ practice (FR-5.3), full CBT (FR-6.1), autosave (FR-6.3), attempt history (FR-7.1), accurate scores (FR-6.4), analytics (FR-7.2/3), streaks (FR-7.5), AI generation (FR-8.1/2), recommendations (FR-8.4/9), incorrect revision (FR-7.4), owner dashboard (FR-10), human approval (FR-2.3/10.2), responsive mobile (FR-11.1), Vercel deploy (Phase 7), docs + tests (docs 06/09 + test report).

## 12. Open decisions for owner

1. **Brand:** approve PrepVela vs. keep EXAMORA (domain conflict) — **recommend PrepVela**.
2. **NEET 2027 pattern:** which config becomes `active` before Feb 2027 bulletin — recommend keeping 2026 notified config active and offering 200Q/3h20m as a labelled "2027 website statement" simulation.
3. **Pricing:** free + ₹799/year Core + ₹1,499/year Pro (benchmarks: Testbook ₹799/yr, Khanmigo $4/mo, UWorld $339+) — approve before billing build.
4. **Languages at launch:** English + Hindi (NEET offers 13) — approve expansion order.
