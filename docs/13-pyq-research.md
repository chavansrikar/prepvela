# 13 — PYQ & Legal Sources Research (Historical Papers Agent)

**Date:** 10 Dec 2026. Method: `webfetch` + direct HTTP retrieval; `websearch` returned HTTP 402. Every URL marked Verified was fetched (HTTP 200, content inspected). **No question text was fabricated or reproduced in the research report.**

## 1. Headline finding — correct the content plan

Official NEET papers and answer keys **are** publicly released, but:

- The machine-readable NTA CMS lists **56 NEET question papers**: 52 for **2025** (language/set variants) and 4 for **2026** (SET 50/60/70/80, Shift 1). Zero NEET answer keys are in that CMS.
- **2026 answer keys** (provisional + final for both the 3 May sitting and 21 June re-exam) are on the legacy NEET microsite / `cdnbbsr.s3waas.gov.in`.
- Older years (2013, 2016–2024) and AIPMT were **not found** in current official portals during this session. Their availability is **unverified**, not proven absent.
- Both sampled question-paper PDFs were **image-only scans with no text layer** (`pdftotext` returned zero lines) → OCR + human double-entry is mandatory.

**Consequence:** doc 01's MVP estimate of "10 years × 180 ≈ 1,800 PYQs" was optimistic. The defensible starting target is **"maximum verifiable from 2025/2026 official PDFs"**; every additional year is a per-file sourcing task. Never claim coverage we cannot evidence. PRD §6 FR-5 and doc 09 Phase 4 are corrected accordingly.

## 2. Verified official sources

| Source | URL | Holding |
|---|---|---|
| NEET microsite | https://neet.nta.nic.in/ | Bulletins, syllabus, notices, answer keys |
| Archive menu | https://neet.nta.nic.in/archive/ | NEET(UG)-2025; older year slugs 404 |
| NTA NEET page | https://www.nta.gov.in/exams/neet/ | "Past papers and answer keys" link |
| NTA document search | https://www.nta.gov.in/documents/?type=answer-key | Searchable official documents |
| Past-papers CMS API | https://www.nta.gov.in/cms/api/past-papers?locale=en&populate%5B0%5D=document&exam=neet&pagination%5Bpage%5D=1&pagination%5BpageSize%5D=100 | 56 NEET items, 2025=52 / 2026=4 |
| 2026 final key PDF | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/20260716131467523.pdf | Booklet codes 50/60/70/80, Q1–180, 16-07-2026 |
| 2026 provisional key (re-exam) | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/06/20260625208933797.pdf | Provisional |
| 2026 provisional key (3 May) | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/05/202605061448997112.pdf | Provisional |
| Example 2026 paper PDF | https://www.nta.gov.in/cms/uploads/Paper_20260623154909_38180b55f2.pdf | ~21 MB scan, "Set 50 SUSHRUT English" |
| 2026 syllabus | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf | NMC/UGMEB notified |
| NTA copyright policy | https://neet.nta.nic.in/copyright-policy/ | Permission + accuracy + attribution required |
| Copyright Act §52 | https://indiankanoon.org/doc/1013176/ | Narrow exam-use exception, not bulk republishing |
| Fabricated-document notice (20 Jul 2026) | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/202607201141028453.pdf | Public Examinations (Prevention of Unfair Means) Act 2024 |
| Official practice | https://examprepkaro.nta.gov.in/ · https://www.nta.gov.in/prepare/ | NTA's own free practice, IIT-PAL |

## 3. Copyright & provenance rules

- NTA's policy: reproduce only after permission, accurately, with prominent source acknowledgement; excludes material flagged as NTA/third-party copyright.
- Copyright Act §52(1)(i) permits copyrighted material *as part of* exam questions/answers — **not** a licence to republish whole papers as a database.
- Government work ownership §17(d); 60-year term cited secondarily — confirm against the Act before reliance.
- Three artefacts must stay separate:
  - **Question text** — verbatim transcription from official PDF, immutable, source URL + retrieval date + rights note.
  - **Answer key** — provisional vs final as distinct versions; never silently "correct" an answer.
  - **Explanation** — a new original work, labelled `editorial`/`ai_generated`, **never** an official key.
- NTA's 20 Jul 2026 notice: fabricated/AI-generated exam documents attract offences under the Public Examinations Act 2024, BNS 2023 and IT Act 2000. Presenting generated content as an official PYQ is provenance falsification.

## 4. Repository data model (additions to doc 05)

Per-PYQ fields to add: `exam_session` (`main`/`re_examination`/`phase_1`/`phase_2`), `set_code`, `shift`, `language`, `figure_ref`, `answer_key_version` (`provisional`/`final`/`none_available`), `source_sha256`, `retrieved_at`, `ocr_confidence`, `transcription_method`, `explanation_origin`, `verifier`, `verified_at`, `dispute_flag`, `ambiguity_note`, `license_note`.

Verification ladder: `unverified → digitized → key_checked → expert_reviewed → published`. `source_type = ai_generated` can **never** reach `published` in the PYQ collection.

## 5. Workflow

1. **Acquire** only from official domains; record URL, timestamp, SHA-256, linking page. Reject screenshots/reposts/leaked papers.
2. **Digitise** with OCR + independent double-entry; preserve page images and figure crops; human adjudicates low-confidence tokens; never let a model "reconstruct" illegible text.
3. **Cross-check key** by year + session + booklet code; prefer final key; flag missing entries, bonus/dropped questions, compensatory marks.
4. **Expert review** by a subject teacher; two reviewers for disputed items; log reviewer and date.
5. **Publish** with source URL, retrieval date, verifier, key version and rights note; maintain change log and takedown path.
6. **Separate** generated questions into a labelled practice collection; periodic source re-check against stored hash.

## 6. Risks

Copyright/takedown (permission policy); answer-key disputes (2024 NCERT-error and compensatory-marks controversy, 2026 challenges); OCR errors (image-only PDFs); variants (booklet codes, shifts, 13 languages); fabrication (NTA notice); source volatility (two NTA platforms, opaque CMS URLs, 404 year slugs); false coverage claims (third-party "2000–2026, 39 papers" marketing is unverified).

## 7. Verification log (selected)

Verified HTTP 200 + content inspected: NEET microsite, archive, copyright policy, final-key page; NTA NEET/documents/prepare pages; CMS past-papers API (JSON); sample 2026 paper PDF; 2026 final key PDF; AI-document notice PDF; 2025 NMC syllabus PDF; Copyright Act §52; Wikipedia NEET history. Transport error / timeout: NCERT textbook portal; Wayback CDX. **No archival snapshot data was retrieved.**
