# 01 — Product Research Report

**Prepared:** 10 Dec 2026 · Research agent: Product Research & Strategy
**Method:** direct fetches of competitor sites + Bing RSS + Wikipedia. `websearch` returned HTTP 402 throughout; claims that could not be verified are flagged. All prices are snapshots subject to promotion.

## 1. Executive summary

1. **Huge, trust-poor market.** NEET UG 2026: 2,279,743 registered / 1,999,895 appeared; 2024: 2,406,079 registered ([Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate))). BYJU'S valuation collapsed to ~zero with insolvency proceedings ([Wikipedia](https://en.wikipedia.org/wiki/Byju%27s)); Unacademy was acquired by upGrad for ~$206M in Sept 2026, ~94% below peak ([Wikipedia](https://en.wikipedia.org/wiki/Unacademy)).
2. **Format discontinuity:** NTA announced in May 2026 that NEET goes fully CBT from 2027 ([The Hindu](https://www.thehindu.com/education/neet-ug-paper-leak-row-exam-to-go-fully-computer-based-from-next-year-says-education-minister-pradhan/article70981929.ece)); NTA's site simultaneously lists paper-based 200Q/3h20m for 2027 ([NTA](https://www.nta.gov.in/exams/neet/)). Incumbents are quiz/PDF-first → faithful CBT simulator is a wedge.
3. **Nobody owns the full stack** of verified content + honest practice + cross-exam identity. Strong point solutions exist (UWorld explanations, Anki memory, Testbook price, PW distribution, Embibe AI) but none combine them.
4. **Wedge:** verified PYQ with provenance + NTA-faithful CBT + honest mastery/streaks, transparent ₹799–₹1,499/year, shared concept graph making JEE/CUET/MCAT cheap later.

## 2. Market context (verified)

| Fact | Source |
|---|---|
| NEET UG 2026: 2.28M registered, 2.0M appeared (re-exam 21 Jun 2026 after 3 May cancellation) | [Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate)) |
| 180 Q (45/45/90), 720 marks, 180–195 min, +4/−1, 13 languages | [Vedantu](https://www.vedantu.com/neet), [Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate)) |
| ~109,170 MBBS seats, ~196,515 total medical seats | [Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate)) |
| CBT from 2027 announced 15 May 2026 | [Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate)), [The Wire](https://thewire.in/education/neet-2026-re-examination-on-june-21-minister-pradhan-says-exam-to-be-computer-based-from-next-year) |
| 2024 & 2026 paper-leak controversies; dropped/bonused questions | [Wikipedia](https://en.wikipedia.org/wiki/National_Eligibility_cum_Entrance_Test_(Undergraduate)) |

**Implication:** answer-key volatility makes versioned keys a trust moat, not a cosmetic feature.

## 3. Competitor profiles (condensed)

| Competitor | Scale / positioning | Verified pricing | Strengths | Gaps |
|---|---|---|---|---|
| [BYJU'S](https://www.byjus.com/) | 150M+ downloads; collapsed valuation, insolvency ([Wiki](https://en.wikipedia.org/wiki/Byju%27s)) | Freemium → paid, sales/loan-led | Knowledge graph, content library | Trust collapse, aggressive sales, 200K-user leak |
| [Unacademy](https://unacademy.com/) | 10cr learners claimed; 200+ exams; acquired by upGrad $206M ([Wiki](https://en.wikipedia.org/wiki/Unacademy)) | Plus subscription | Live classes, educator marketplace | Educator churn, 22M-record breach, separate courses per exam |
| [Physics Wallah](https://www.pw.live/neet) | 15M+ students claimed; 11,713 DPPs, 798 NEET tests (own site) | **UNVERIFIED** | Price/value, distribution, PYQ books | No price transparency, faculty-dependency |
| [ALLEN](https://www.allen.ac.in/) | 44.5L+ mentored; 450+ test centres | **UNVERIFIED** | Results brand, physical network | Classroom-first, expensive |
| [Aakash](https://www.aakash.ac.in/) | 36+ yrs; free SEO content, predictors | **UNVERIFIED** | Brand, counselling funnel | Fragmented properties, no unified identity |
| [Vedantu](https://www.vedantu.com/neet) | Live 1:1/small-group | **₹1,350+; ₹9,000/yr; ₹800/hr 1:1** | Transparent-ish entry price | Practice/analytics secondary |
| [Doubtnut](https://www.doubtnut.com/) | Photo doubt solving, vernacular | **UNVERIFIED** | Instant video answers | One question at a time; no PYQ/CBT/identity |
| [Testbook](https://testbook.com/pass) | 9.3cr registered claimed, 670+ exams | **₹799/yr Pass** | Price/volume benchmark, 30,000+ PY papers | Govt-exam-centric, no provenance |
| [PrepLadder](https://prepladder.com/courses/medical-pg/plan) | NEET PG leader | **PRO ₹11,899; ELITE ₹22,499** | Recall system, analytics | PG only, high price |
| [Marrow](https://www.marrow.com/) | PG/NExT, GT analytics | **UNVERIFIED** (403) | Peer-reviewed content | PG only, opaque pricing |
| [Embibe](https://www.embibe.com/in-en/home/) | 400+ exams, state-govt portals | Free core + paid analysis ([INDIAai](https://indiaai.gov.in/startup/embibe)) | Free unlimited mocks, DKT personalisation | No PYQ provenance chain |
| [Khan Academy](https://www.khanacademy.org/) | Global, nonprofit; Khanmigo | **Free; Khanmigo $4/mo** ([Wiki](https://en.wikipedia.org/wiki/Khan_Academy)) | Mastery learning, official SAT/AP | No NEET/PYQ/mock culture; AI errors in WSJ test |
| [Kaplan](https://www.kaplan.com/) | US exams, B2B licensing | Product-specific, unverified | All Access institutional license | US-centric, fragmented |
| [Princeton Review](https://www.princetonreview.com/medical/mcat-practice) | MCAT, 4,700–4,900 QBank | Hidden behind advisors | MCAT-like UI, analytics | Opaque pricing |
| [UWorld](https://gradschool.uworld.com/mcat/) | 5M+ learners; gold-standard explanations | **$339–$1,549** | Rationales, adaptive planner, SRS | Premium, US-only, separate products/exam |
| [Anki](https://apps.ankiweb.net/) | Best-in-class SRS | Free + paid iOS | Memory engine | No syllabus/PYQ/CBT — integrate/export, don't rebuild |
| [Quizlet](https://en.wikipedia.org/wiki/Quizlet) | 60M+ MAU, 500M+ sets (2021) | Freemium, price unverified | AI tools, huge library | UGC accuracy, no verified exam content |

## 4. Gap analysis — the opportunity

1. **Unified multi-exam learner identity** — no platform carries canonical mastery/error history across NEET → JEE → CUET → MCAT.
2. **Provenance-grade PYQ repository** — nobody offers year + shift/code + source link + official/provisional/final key state + change log.
3. **Honest streak** — existing gamification rewards time, punishes life; no freeze/recovery tokens.
4. **Owner-controlled exam onboarding** — no system assembles an editable plan from learner-declared constraints with an exam adapter.
5. **Low-cost NTA-faithful CBT** — palette, mark-for-review, section tabs, +4/−1, keyboard nav, multilingual, browser-first.
6. **Answer-key delta handling** — official → challenged → final, bonus, dropped questions as first-class data.
7. **Prep → rank → counselling continuity** — disconnected today.
8. **Price honesty** — published, cancel-anytime pricing.
9. **Grounded AI with citations** — tutor that cites "NCERT Bio Ch. 8, 2023 Q#142" and refuses outside corpus.
10. **Vernacular depth tied to assessment** — Hindi/NCERT-aligned terminology under-served.

## 5. Monetization

| Option | Price | Benchmark |
|---|---|---|
| Freemium (diagnostic + few mocks + limited PYQ) | ₹0 | [Embibe](https://www.embibe.com/in-en/home/), [Khan](https://www.khanacademy.org/) |
| Core subscription | **₹199/mo or ₹799/yr** | [Testbook Pass ₹799/yr](https://testbook.com/pass) |
| Pro (grounded AI tutor, plan, key versioning, exports) | **₹1,499–₹1,999/yr** | Khanmigo $4/mo; UWorld $339+ |
| Mentor/human review tier | ₹3,999–₹6,999/yr | PrepLadder ₹11,899+ |
| Per-exam packs 30/90d | ₹299 / ₹699 | UWorld duration tiers |
| B2B/B2G white-label | ₹100–300/learner/yr | Embibe portals, Kaplan All Access |
| Post-exam adjacency | Revenue share/CPA | Collegedunia |

**Stance:** publish every price, no EMIs, no scholarship theatre, one-click cancel.

## 6. MVP recommendation (opinionated)

**P0:** configurable onboarding + editable plan; verified PYQ vault v1 (**maximum verifiable** official content — research found machine-listed papers only for 2025 and 2026; 100% source-linked, OCR + double-entry); NTA-faithful CBT v1 (180Q/180min/+4−1, palette, EN+HI); honest streak + mastery; prescriptive analytics + auto error notebook; grounded RAG tutor with citations and refusals; syllabus tracker with revision due dates; freemium + ₹799 Core. *Corrected after PYQ research — see doc 13.*

**Not in MVP:** live classes, faculty marketplace, video, offline centres, 50-exam coverage, 30,000 PYQs, proctoring, guarantees, counselling, native apps.

**Beta success metrics:** 4-week retention ≥35%; ≥3 CBT mocks/active user/month; ≥95% key-correction accuracy; AI citation accuracy ≥98%; measurable accuracy lift on repeated topics.

## 7. Top 10 product risks

1. Content/IP & provenance (PrepLadder litigation precedent).
2. Exam-format volatility (CBT 2027, 200Q statement, re-exams).
3. Answer-key accuracy / trust collapse.
4. AI hallucination + unit economics (Khanmigo error precedent).
5. Price compression by free incumbents.
6. CAC vs incumbents' distribution.
7. Minor privacy/compliance (DPDP; breach precedents).
8. Multi-exam dilution before NEET quality proven.
9. Gamification backlash.
10. Seasonality & faculty dependency.

## 8. Roadmap

| Phase | Timeline | Focus | Exit |
|---|---|---|---|
| 0 Foundation | M0–3 | Content pipeline, official 2025/2026 PYQ v1, CBT spec, 30 interviews, pricing test | Every published item source-linked + key-versioned; 2 CBT prototypes |
| 1 Private beta | M3–6 | Onboarding, CBT, tracker, streak, analytics, grounded tutor | 500–2,000 users, retention ≥35%, citation ≥98% |
| 2 Public launch | M6–12 | Freemium + ₹799/₹1,499, key versioning, Hindi, PWA | 25–50k MAU, B2B pilots |
| 3 Multi-exam | M12–18 | JEE Main + CUET on shared graph, packs | Mastery retained across ≥2 exams |
| 4 Global | M18–24+ | MCAT adapter, white-label, counselling partnerships | First non-India exam live |

## 9. Verification flags

- **UNVERIFIED:** PW/ALLEN/Aakash/Marrow/Quizlet exact prices, Doubtnut scale/funding, TPR/Kaplan exact prices, "Care360" as distinct product.
- **Site inconsistency:** UWorld markets "3,000+" MCAT questions while on-page counter showed 1,816 at fetch.
- Pricing snapshots as of 10 Dec 2026; Indian edtech pricing is A/B-tested and coupon-driven.

**Full agent report is available in the research session; this document is the workspace summary.**
