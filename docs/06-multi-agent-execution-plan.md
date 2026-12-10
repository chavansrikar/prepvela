# 06 — Multi-Agent Execution Plan

> Lead agent = Project Manager + Chief Architect + Integration Controller (this session).
> Research phase uses real parallel `general` subagents; implementation uses isolated worktrees/branches coordinated by the lead.

## 1. Organization

| # | Agent | Primary responsibility | Key deliverable | Branch / worktree |
|---|---|---|---|---|
| 1 | Product Research & Strategy | Competitors, gaps, monetization, roadmap, MVP | Competitive report, PRD inputs, roadmap | `research/product` |
| 2 | Examination Research | NEET official rules, pattern, syllabus, process, citations | NEET dossier + source registry | `research/exam-neet` |
| 3 | PYQ Research | Legal sources, verified papers, provenance | PYQ repository spec + workflow | `research/pyq` |
| 4 | Syllabus & Curriculum | Hierarchical curriculum, versions, diffs | Curriculum engine spec + version data | `research/syllabus` |
| 5 | AI Question Generation | Generators + 8-stage validation | Generation/validation pipeline spec | `feat/ai-questions` |
| 6 | CBT Engine | Sessions, autosave, timers, submit | CBT module + tests | `feat/cbt` |
| 7 | Student Intelligence | Profiles, attempts, analytics, streaks | Analytics module + tests | `feat/analytics` |
| 8 | AI Mentor | Context-aware tutor, RAG | Mentor module | `feat/mentor` |
| 9 | Frontend / UI-UX | Mobile-first components, screens | Design system + screens | `feat/frontend` |
| 10 | Backend / Database | APIs, auth, schema, RLS | Schema migrations + APIs | `feat/backend` |
| 11 | Infrastructure / Performance | Hosting, caching, jobs, cost | Infra config + budget | `feat/infra` |
| 12 | QA & Verification | Unit/integration/E2E/security/perf tests | Test suites + test report | `feat/qa` |

## 2. Coordination rules

1. **Shared documentation lives in `/docs`; it is lead-owned.** Agents may read all docs; only the lead merges changes to architecture/API/DB docs.
2. **Common contracts:** `07-api-design.md`, `04-system-architecture.md`, `05-database-er-diagram.md` are the source of truth. No agent invents a conflicting schema or endpoint.
3. **Isolation:** each implementation agent works in its own worktree/branch created via `worktree_create`; the lead moves sessions where needed via `session_move`. No two agents edit the same shared file.
4. **Task assignment:** the lead writes a one-paragraph brief per agent with inputs, expected outputs, files owned, and definition of done before spawning.
5. **Reporting:** each agent reports (a) completed files, (b) decisions made, (c) blockers, (d) deviations from contracts. Blockers are recorded in `docs/blockers.md`.
6. **Integration:** agents never merge to `main`. The lead reviews diffs, runs tests, resolves contract conflicts, and merges in dependency order.
7. **No fake parallelism:** research and independent feature work genuinely run concurrently via subagents; dependent work (e.g., CBT tests after CBT engine) is sequenced.

## 3. Dependency / execution order

```
Research (parallel):  Agents 1,2,3,4  ─┐
                      Architecture (lead) ├─> contract freeze (docs 04/05/07)
Research (parallel):  Agents 5,11       ─┘
                                  │
Phase 2 (parallel, isolated): Agents 10 (backend/DB), 9 (frontend shell), 6 (CBT), 5 (AI questions)
                                  │
Phase 3 (parallel): Agents 7 (analytics), 8 (mentor)
                                  │
Phase 4: Agents 2,3,4 produce NEET content → lead integrates via owner approval
                                  │
Phase 5: Admin console + approval gates (lead + agent 10)
                                  │
Phase 6: Agent 12 QA across all modules; agent 11 perf/security pass
                                  │
Phase 7: Lead deploys (Vercel + Supabase), verifies acceptance criteria
```

## 4. RACI (high level)

| Activity | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| Architecture decisions | Lead | Lead | 10,11,9 | all |
| Exam config & approval policy | Lead | Owner | 1,2,4,12 | all |
| NEET content accuracy | Agent 2 | Lead/Owner | 3,4,12 | users |
| PYQ verification | Agent 3 | Owner | 2,12 | users |
| AI question validation | Agent 5 | Owner | 2,12 | users |
| CBT reliability | Agent 6 | Lead | 10,12 | 9 |
| Security/RLS | Agent 10 | Lead | 11,12 | all |
| Deployment | Lead | Owner | 11 | all |

## 5. Definition of done (per module)

- Code compiles and passes typecheck/lint.
- Unit tests for pure logic (scoring, marking, streak, validation) pass.
- Integration test against Supabase (local or staging) passes with RLS verified.
- API contract from `07-api-design.md` honored exactly; changes proposed, not silently made.
- No placeholder/fabricated data; provenance recorded for content.
- Brief report written to `docs/reports/<agent>.md` with decisions, blockers, test results.

## 6. Integration gates (lead review)

- **G0 Contract freeze:** docs 04/05/07 reviewed; no unresolved cross-module conflicts.
- **G1 Data layer:** migrations applied; RLS policies tested for cross-user denial.
- **G2 Core flows:** auth → profile → exam select → practice → attempt → result works end-to-end.
- **G3 CBT:** autosave/recovery/idempotent submit verified under simulated network loss.
- **G4 Intelligence:** analytics + streak + mistakes verified against recorded attempts.
- **G5 Content:** NEET info/syllabus/PYQs verified and owner-approved; no fabricated PYQs.
- **G6 AI:** generated questions pass validation and require approval; mentor uses verified RAG only.
- **G7 Quality:** full test report, performance and security checks pass.
- **G8 Release:** acceptance criteria (§24 of master prompt) all demonstrated; deployment verified.

## 7. Tool mapping in this environment

- Real parallel research: `subagent` tool (`general`), background mode, multiple concurrent sessions.
- Isolation: `tools.opencode.worktree_create` / `worktree_list` / `worktree_remove` (via `execute`) and `session_move` for primary working dir.
- Shared docs edited by lead with `write`/`edit`; agents write only their owned files.
- Continuous evaluation: lead runs typecheck/tests after each integration and reviews diffs against contracts.
