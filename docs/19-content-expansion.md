# 19 — Content Expansion (Answer to "not enough data")

## 1. What the evidence allows

Research re-confirmed against NTA's live CMS API on 11 Dec 2026:

- **56 NEET question-paper PDFs**: 52 for 2025 (13 languages × 4 set codes) and 4 for 2026 (SET 50/60/70/80, Shift 1).
- **Zero** NEET papers for 2013 or 2016–2024 are published in that API. A year-filtered query for 2024 returned `total: 0`.
- The sampled PDFs are image-only scans; bulk digitisation requires OCR + human double-entry.

**Therefore older PYQs cannot be added as verified content from any source we found.** Fabricating them would corrupt every downstream statistic and violate NTA's copyright/fabrication policies (docs 13, 17). We will not do it.

## 2. What was added instead

| Item | Result |
|---|---|
| Live past-paper catalogue (`/papers`, `/api/papers/catalog`) | All 56 official PDFs, cached daily from NTA's public API, grouped by year with set/language/shift and direct official links. Learners can open every paper NTA publishes today |
| Verified bulk import (`POST /api/admin/questions/import`, owner-only) | Up to 500 digitised questions per call; each must pass the provenance checks (official domain, SHA-256, human double-entry/OCR ≥0.95, named verifier, final/provisional key, licence note); duplicates skipped; audit logged. This is the fast path to thousands of real PYQs once sources are supplied |
| Expanded labelled practice bank | **249 expert-authored questions** across Physics, Chemistry, Botany and Zoology, covering **all 50 notified syllabus units**, in all six formats (189 MCQ, 22 assertion/reason, 16 statement, 10 numerical, 6 match-the-following, 6 fill-in), each labelled "not a PYQ" |
| Generator/RAG breadth | Offline templates and mentor retrieval now draw on the expanded bank |

## 3. Verification

- `npm run typecheck` ✅ · `npm test` **41/41** ✅ (content-bank suite: ≥150 questions, subject coverage, all 50 units, all six formats, provenance labelling, validation, no duplicates) · `npm run build` ✅.
- Live smoke: `/papers` → 200; catalog → 56 papers, years `[2026, 2025]`; paginated bank API → **249 questions across all 50 units and all six formats**, 100% `expert_authored`; bulk import of a human-verified item → inserted as `official_pyq`.
- Next.js version-specific docs in `node_modules/next/dist/docs/` were reviewed before the latest changes (`route.md`, `server-and-client-components.md`, `fetch.md`); the async `params` and `fetch(..., { next: { revalidate } })` patterns in use are correct for this release.

## 4. Honest limits

- The platform currently contains **1 digitised PYQ**, not thousands. Volume will grow only from official sources through the owner-approved import workflow.
- If you have official older-year papers (or permission to use a licensed question set), supply the PDFs/JSON with source URLs and hashes and they can be ingested in bulk the same day.
- AI-generated practice can be created in unlimited quantity via `/ai-lab`, but it is always labelled and never presented as a past paper.
