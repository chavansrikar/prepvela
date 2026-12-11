import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "./db";
import {
  aiConversations, aiGenerations, aiMessages, aiValidations, answerKeys, auditLogs,
  contentApprovals, dailyActivity, examResults, examSessions, previousYearPapers,
  lessonProgress, questionAttempts, questions, studyPlans, studentProfiles, studentResponses, users,
} from "./schema";
import type { DigitizedQuestionInput, PaperInput } from "@/lib/pyq";
import { scoreSession } from "@/lib/scoring";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";
import { localDate, mergeActivity, computeStreak, DEFAULT_THRESHOLDS } from "@/lib/streak";
import type {
  Difficulty, Question, QuestionOption, ResponseAnswer, SessionScore, SourceType,
  StudentProfile, VerificationStatus,
} from "@/lib/types";

export interface AttemptInput {
  questionId: string;
  selected: string[];
  correct: boolean;
  timeSpentMs: number;
  source: string;
}

export interface SessionInfo {
  id: string;
  questionIds: string[];
  answers: Record<string, ResponseAnswer>;
  startedAt: string;
  endsAt: string;
  status: "active" | "submitted";
  examVersionId: string;
}

export interface StoredResult {
  id: string;
  sessionId: string;
  at: string;
  score: SessionScore;
  review: Array<Record<string, unknown>>;
  markingScheme: typeof ACTIVE_EXAM_CONFIG.markingScheme;
}

function toQuestion(row: typeof questions.$inferSelect): Question {
  return {
    id: row.id,
    examId: row.examId,
    examVersionId: row.examVersionId,
    subjectId: row.subjectId,
    subjectName: row.subjectName,
    chapterId: row.chapterId ?? undefined,
    chapterName: row.chapterName ?? undefined,
    topicId: row.topicId ?? undefined,
    topicName: row.topicName ?? undefined,
    type: row.questionType as Question["type"],
    difficulty: row.difficulty as Difficulty,
    stem: row.stem,
    options: row.options as QuestionOption[],
    correctOptionIds: row.correctOptionIds as string[],
    answerText: row.answerText ?? undefined,
    explanation: row.explanation,
    sourceType: row.sourceType as SourceType,
    verificationStatus: row.verificationStatus as VerificationStatus,
    sourceUrl: row.sourceUrl ?? undefined,
    sourceLabel: row.sourceLabel ?? undefined,
    year: row.year ?? undefined,
    dropped: row.dropped,
  };
}

async function getQuestionsByIds(ids: string[]): Promise<Question[]> {
  if (ids.length === 0) return [];
  const rows = await db().select().from(questions).where(inArray(questions.id, ids));
  return rows.map(toQuestion);
}

async function bumpActivity(userId: string, patch: { date: string; questions?: number; seconds?: number; tests?: number }, thresholds = DEFAULT_THRESHOLDS) {
  const existing = await db().select().from(dailyActivity).where(
    and(eq(dailyActivity.userId, userId), eq(dailyActivity.activityDate, patch.date)),
  ).limit(1);
  const merged = mergeActivity(existing[0] ? {
    activityDate: String(existing[0].activityDate),
    questionsSolved: existing[0].questionsSolved,
    studySeconds: existing[0].studySeconds,
    testsCompleted: existing[0].testsCompleted,
    meaningfulActivity: existing[0].meaningfulActivity,
  } : undefined, {
    activityDate: patch.date,
    questionsSolved: patch.questions ?? 0,
    studySeconds: patch.seconds ?? 0,
    testsCompleted: patch.tests ?? 0,
  }, thresholds);
  await db().insert(dailyActivity).values({
    userId, examId: ACTIVE_EXAM_CONFIG.examId, activityDate: patch.date,
    questionsSolved: merged.questionsSolved, studySeconds: merged.studySeconds,
    testsCompleted: merged.testsCompleted, meaningfulActivity: merged.meaningfulActivity,
  }).onConflictDoUpdate({
    target: [dailyActivity.userId, dailyActivity.examId, dailyActivity.activityDate],
    set: {
      questionsSolved: merged.questionsSolved, studySeconds: merged.studySeconds,
      testsCompleted: merged.testsCompleted, meaningfulActivity: merged.meaningfulActivity,
    },
  });
}

export const neonStore = {
  async getQuestions(f: { subject?: string; chapter?: string; topic?: string; source?: string; limit: number; cursor: number }): Promise<Question[]> {
    const conditions = [eq(questions.visibility, "published")];
    if (f.subject) conditions.push(eq(questions.subjectId, f.subject));
    if (f.chapter) conditions.push(eq(questions.chapterId, f.chapter));
    if (f.topic) conditions.push(eq(questions.topicId, f.topic));
    if (f.source) conditions.push(eq(questions.sourceType, f.source));
    const rows = await db().select().from(questions).where(and(...conditions)).limit(f.limit).offset(f.cursor);
    return rows.map(toQuestion);
  },

  async getQuestionsForUnit(unitId: string): Promise<Question[]> {
    const rows = await db().select().from(questions).where(eq(questions.chapterId, unitId)).limit(20);
    return rows.map(toQuestion);
  },

  async getQuestionIds(): Promise<string[]> {
    const rows = await db().select({ id: questions.id }).from(questions)
      .where(eq(questions.visibility, "published")).limit(180);
    return rows.map((r) => r.id);
  },

  async getProfile(userId: string): Promise<StudentProfile | null> {
    const [user] = await db().select().from(users).where(eq(users.id, userId)).limit(1);
    const [profile] = await db().select().from(studentProfiles).where(eq(studentProfiles.userId, userId)).limit(1);
    if (!user || !profile) return null;
    return {
      id: profile.id, userId, studentId: profile.studentId,
      fullName: user.fullName ?? "", email: user.email,
      preferredLanguage: user.preferredLanguage, country: user.country,
      state: user.state ?? undefined, timeZone: user.timeZone,
      currentLevel: profile.currentLevel ?? undefined, classYear: profile.classYear ?? undefined,
      stream: profile.stream ?? undefined, preparationMode: profile.preparationMode ?? undefined,
      dailyQuestionTarget: profile.dailyQuestionTarget, dailyStudyMinutes: profile.dailyStudyMinutes,
      targetExamId: profile.targetExamId, targetYear: profile.targetYear,
    };
  },

  async saveProfile(userId: string, p: StudentProfile): Promise<StudentProfile> {
    await db().update(users).set({
      fullName: p.fullName, preferredLanguage: p.preferredLanguage, country: p.country,
      state: p.state ?? null, timeZone: p.timeZone,
    }).where(eq(users.id, userId));
    const values = {
      userId, studentId: p.studentId || `PV-${Date.now().toString(36).toUpperCase()}`,
      currentLevel: p.currentLevel ?? null, classYear: p.classYear ?? null,
      stream: p.stream ?? null, preparationMode: p.preparationMode ?? null,
      targetExamId: p.targetExamId, targetYear: p.targetYear,
      dailyQuestionTarget: p.dailyQuestionTarget, dailyStudyMinutes: p.dailyStudyMinutes,
    };
    await db().insert(studentProfiles).values(values).onConflictDoUpdate({
      target: studentProfiles.userId,
      set: {
        currentLevel: values.currentLevel, classYear: values.classYear,
        stream: values.stream, preparationMode: values.preparationMode,
        targetExamId: values.targetExamId, targetYear: values.targetYear,
        dailyQuestionTarget: values.dailyQuestionTarget, dailyStudyMinutes: values.dailyStudyMinutes,
      },
    });
    return p;
  },

  async recordAttempts(userId: string, attempts: AttemptInput[]) {
    if (attempts.length) {
      const known = await getQuestionsByIds(attempts.map((a) => a.questionId));
      await db().insert(questionAttempts).values(attempts.map((a) => {
        const q = known.find((item) => item.id === a.questionId);
        return {
          userId, examId: ACTIVE_EXAM_CONFIG.examId, questionId: a.questionId,
          selected: a.selected, correct: a.correct, timeSpentMs: a.timeSpentMs,
          source: a.source, at: new Date(), subjectId: q?.subjectId ?? "unknown",
          subjectName: q?.subjectName ?? "Unknown", chapterName: q?.chapterName ?? null,
          topicName: q?.topicName ?? null, difficulty: q?.difficulty ?? "medium",
        };
      }));
    }
    const tz = (await this.getProfile(userId))?.timeZone ?? "Asia/Kolkata";
    await bumpActivity(userId, {
      date: localDate(new Date().toISOString(), tz),
      questions: attempts.length,
      seconds: Math.round(attempts.reduce((s, a) => s + a.timeSpentMs, 0) / 1000),
    });
    return { recorded: attempts.length };
  },

  async startSession(userId: string, questionIds: string[], durationMinutes: number): Promise<SessionInfo> {
    const [row] = await db().insert(examSessions).values({
      userId, testId: "neet-full-mock", examId: ACTIVE_EXAM_CONFIG.examId,
      endsAt: new Date(Date.now() + durationMinutes * 60_000), questionIds,
    }).returning();
    return {
      id: row.id, questionIds, answers: {}, startedAt: row.startedAt.toISOString(),
      endsAt: row.endsAt.toISOString(), status: "active", examVersionId: ACTIVE_EXAM_CONFIG.versionId,
    };
  },

  async getSession(userId: string, id: string): Promise<SessionInfo | null> {
    const [row] = await db().select().from(examSessions).where(and(eq(examSessions.id, id), eq(examSessions.userId, userId))).limit(1);
    if (!row) return null;
    const responses = await db().select().from(studentResponses).where(eq(studentResponses.sessionId, id));
    const answers: Record<string, ResponseAnswer> = {};
    for (const r of responses) {
      answers[r.questionId] = {
        questionId: r.questionId, selectedOptionIds: r.selectedAnswer as string[],
        timeSpentMs: r.timeSpentMs, visited: r.visited, markedForReview: r.markedForReview,
      };
    }
    return {
      id: row.id, questionIds: row.questionIds as string[], answers,
      startedAt: row.startedAt.toISOString(), endsAt: row.endsAt.toISOString(),
      status: row.status as "active" | "submitted", examVersionId: ACTIVE_EXAM_CONFIG.versionId,
    };
  },

  async syncSession(userId: string, id: string, answers: Record<string, ResponseAnswer>): Promise<SessionInfo | null> {
    const session = await this.getSession(userId, id);
    if (!session || session.status !== "active") return null;
    for (const [questionId, a] of Object.entries(answers)) {
      await db().insert(studentResponses).values({
        sessionId: id, questionId, selectedAnswer: a.selectedOptionIds,
        timeSpentMs: a.timeSpentMs, visited: a.visited, markedForReview: a.markedForReview,
        syncVersion: Date.now(), updatedAt: new Date(),
      }).onConflictDoUpdate({
        target: [studentResponses.sessionId, studentResponses.questionId],
        set: {
          selectedAnswer: a.selectedOptionIds, timeSpentMs: a.timeSpentMs,
          visited: a.visited, markedForReview: a.markedForReview, syncVersion: Date.now(), updatedAt: new Date(),
        },
      });
    }
    await db().update(examSessions).set({ syncVersion: Date.now() }).where(eq(examSessions.id, id));
    return { ...session, answers: { ...session.answers, ...answers } };
  },

  async submitSession(userId: string, id: string): Promise<StoredResult | null> {
    const session = await this.getSession(userId, id);
    if (!session || session.status === "submitted") return null;
    const questionsForSession = await getQuestionsByIds(session.questionIds);
    const score = scoreSession(questionsForSession, Object.values(session.answers), ACTIVE_EXAM_CONFIG);
    const [result] = await db().insert(examResults).values({
      sessionId: id, userId, examId: ACTIVE_EXAM_CONFIG.examId,
      totalScore: String(score.totalScore), maxScore: String(score.maxScore), accuracy: String(score.accuracy),
      correct: score.correct, incorrect: score.incorrect, unanswered: score.unanswered,
      positiveMarks: String(score.positiveMarks), negativeMarks: String(score.negativeMarks),
      timeSeconds: score.timeSeconds, breakdown: score as unknown as Record<string, unknown>,
    }).onConflictDoNothing().returning();
    if (!result) return null;
    await db().update(examSessions).set({ status: "submitted", submittedAt: new Date() }).where(eq(examSessions.id, id));
    const tz = (await this.getProfile(userId))?.timeZone ?? "Asia/Kolkata";
    await bumpActivity(userId, { date: localDate(new Date().toISOString(), tz), seconds: score.timeSeconds, tests: 1 });
    if (questionsForSession.length) {
      await db().insert(questionAttempts).values(questionsForSession.map((q) => {
        const a = session.answers[q.id];
        return {
          userId, examId: ACTIVE_EXAM_CONFIG.examId, questionId: q.id,
          selected: a?.selectedOptionIds ?? [], correct: score.perQuestion.find((p) => p.questionId === q.id)?.outcome === "correct",
          timeSpentMs: a?.timeSpentMs ?? 0, source: "full_mock", at: new Date(),
          subjectId: q.subjectId, subjectName: q.subjectName,
          chapterName: q.chapterName ?? null, topicName: q.topicName ?? null, difficulty: q.difficulty,
        };
      }));
    }
    return this.getResult(userId, result.id);
  },

  async getResult(userId: string, id: string): Promise<StoredResult | null> {
    const [row] = await db().select().from(examResults).where(and(eq(examResults.id, id), eq(examResults.userId, userId))).limit(1);
    if (!row) return null;
    const breakdown = row.breakdown as unknown as SessionScore;
    const ids = (breakdown.perQuestion ?? []).map((p) => p.questionId);
    const qs = await getQuestionsByIds(ids);
    const review = (breakdown.perQuestion ?? []).map((p) => {
      const q = qs.find((item) => item.id === p.questionId);
      return { ...p, stem: q?.stem, explanation: q?.explanation, subject: q?.subjectName, sourceType: q?.sourceType, answerText: q?.answerText };
    });
    return {
      id: row.id, sessionId: row.sessionId, at: row.calculatedAt.toISOString(),
      score: breakdown, review, markingScheme: ACTIVE_EXAM_CONFIG.markingScheme,
    };
  },

  async getStats(userId: string) {
    const attempts = await db().select().from(questionAttempts).where(eq(questionAttempts.userId, userId));
    const results = await db().select().from(examResults).where(eq(examResults.userId, userId)).orderBy(desc(examResults.calculatedAt));
    const activityRows = await db().select().from(dailyActivity).where(eq(dailyActivity.userId, userId));
    const tz = (await this.getProfile(userId))?.timeZone ?? "Asia/Kolkata";
    const correct = attempts.filter((a) => a.correct).length;
    const bySubject = new Map<string, { total: number; correct: number }>();
    for (const a of attempts) {
      const b = bySubject.get(a.subjectName ?? "Unknown") ?? { total: 0, correct: 0 };
      b.total += 1; if (a.correct) b.correct += 1;
      bySubject.set(a.subjectName ?? "Unknown", b);
    }
    const activity = activityRows.map((a) => ({
      activityDate: String(a.activityDate), questionsSolved: a.questionsSolved,
      studySeconds: a.studySeconds, testsCompleted: a.testsCompleted, meaningfulActivity: a.meaningfulActivity,
    }));
    return {
      totalAttempts: attempts.length, uniqueQuestions: new Set(attempts.map((a) => a.questionId)).size,
      correct, incorrect: attempts.length - correct,
      accuracy: attempts.length ? Math.round((correct / attempts.length) * 1000) / 10 : 0,
      bySubject: [...bySubject.entries()].map(([label, v]) => ({ label, ...v, accuracy: v.total ? Math.round((v.correct / v.total) * 1000) / 10 : 0 })),
      testsCompleted: results.length,
      averageScore: results.length ? Math.round((results.reduce((s, r) => s + Number(r.totalScore), 0) / results.length) * 10) / 10 : 0,
      streak: computeStreak(activity, localDate(new Date().toISOString(), tz)),
      activity,
      results: results.map((r) => ({ id: r.id, at: r.calculatedAt.toISOString(), totalScore: Number(r.totalScore), maxScore: Number(r.maxScore) })),
    };
  },

  async getMistakes(userId: string) {
    const rows = await db().select().from(questionAttempts).where(
      and(eq(questionAttempts.userId, userId), eq(questionAttempts.correct, false)),
    ).orderBy(desc(questionAttempts.at));
    const seen = new Set<string>();
    return rows.filter((r) => !seen.has(r.questionId) && seen.add(r.questionId)).map((r) => ({
      id: r.id, questionId: r.questionId, subjectName: r.subjectName ?? "Unknown",
      chapterName: r.chapterName ?? undefined, topicName: r.topicName ?? undefined,
      difficulty: r.difficulty ?? "medium", at: r.at.toISOString(),
    }));
  },

  // Phase 3
  async createGeneration(userId: string, record: Record<string, unknown>) {
    const [row] = await db().insert(aiGenerations).values({
      userId, examId: String(record.examId ?? ACTIVE_EXAM_CONFIG.examId),
      request: (record.request ?? {}) as Record<string, unknown>,
      result: (record.result ?? {}) as Record<string, unknown>,
      status: String(record.status ?? "completed"), model: record.model as string | null ?? null,
      mode: record.mode as string | null ?? null,
    }).returning();
    const validations = (record.validations ?? []) as Array<Record<string, unknown>>;
    if (validations.length) {
      await db().insert(aiValidations).values(validations.map((v) => ({
        generationId: row.id, questionKey: String(v.questionKey ?? ""),
        stage: String(v.stage ?? ""), result: String(v.result ?? ""),
        details: (v.details ?? {}) as Record<string, unknown>,
      })));
    }
    return { ...record, id: row.id, createdAt: row.createdAt.toISOString() };
  },

  async getGeneration(userId: string, id: string) {
    const [row] = await db().select().from(aiGenerations).where(and(eq(aiGenerations.id, id), eq(aiGenerations.userId, userId))).limit(1);
    if (!row) return null;
    const validations = await db().select().from(aiValidations).where(eq(aiValidations.generationId, row.id));
    return { ...row, validations };
  },

  async listGenerations(userId: string) {
    return db().select().from(aiGenerations).where(eq(aiGenerations.userId, userId)).orderBy(desc(aiGenerations.createdAt)).limit(50);
  },

  async approveGeneratedQuestion(userId: string, generationId: string, key: string) {
    const generation = await this.getGeneration(userId, generationId);
    if (!generation) return null;
    const result = generation.result as { questions?: Question[] };
    const q = (result.questions ?? []).find((item) => item.id === key);
    if (!q) return null;
    const [row] = await db().insert(questions).values({
      examId: q.examId ?? ACTIVE_EXAM_CONFIG.examId, examVersionId: q.examVersionId ?? ACTIVE_EXAM_CONFIG.versionId,
      subjectId: q.subjectId, subjectName: q.subjectName, chapterId: q.chapterId ?? null,
      chapterName: q.chapterName ?? null, topicId: q.topicId ?? null, topicName: q.topicName ?? null,
      questionType: q.type, difficulty: q.difficulty, stem: q.stem,
      options: q.options, correctOptionIds: q.correctOptionIds, answerText: q.answerText ?? null,
      explanation: q.explanation, sourceType: "ai_generated", verificationStatus: "owner_approved",
      sourceLabel: q.sourceLabel ?? null, visibility: "published", dropped: false,
    }).onConflictDoNothing().returning();
    return { id: row?.id ?? q.id, approvedBy: userId };
  },

  async createPlan(userId: string, record: Record<string, unknown>) {
    const [row] = await db().insert(studyPlans).values({
      userId, examId: String(record.examId ?? ACTIVE_EXAM_CONFIG.examId),
      config: (record.config ?? {}) as Record<string, unknown>,
      tasks: (record.tasks ?? []) as Record<string, unknown>[],
    }).returning();
    return { ...record, id: row.id, generatedAt: row.generatedAt.toISOString() };
  },

  async getPlans(userId: string) {
    return db().select().from(studyPlans).where(eq(studyPlans.userId, userId)).orderBy(desc(studyPlans.generatedAt)).limit(20);
  },

  async updatePlan(userId: string, id: string, tasks: Record<string, unknown>[]) {
    const [row] = await db().update(studyPlans).set({ tasks }).where(and(eq(studyPlans.id, id), eq(studyPlans.userId, userId))).returning();
    return row ?? null;
  },

  async createConversation(userId: string, examId: string, title: string) {
    const [row] = await db().insert(aiConversations).values({ userId, examId, title }).returning();
    return { id: row.id, title: row.title, messages: [] };
  },

  async getConversation(userId: string, id: string) {
    const [row] = await db().select().from(aiConversations).where(and(eq(aiConversations.id, id), eq(aiConversations.userId, userId))).limit(1);
    if (!row) return null;
    const messages = await db().select().from(aiMessages).where(eq(aiMessages.conversationId, row.id));
    return { ...row, messages };
  },

  async appendMessage(userId: string, conversationId: string, message: Record<string, unknown>) {
    const convo = await this.getConversation(userId, conversationId);
    if (!convo) return null;
    await db().insert(aiMessages).values({
      conversationId, role: String(message.role), content: String(message.content),
      contextRefs: (message.contextRefs ?? []) as Record<string, unknown>[],
    });
    return { ...convo, messages: [...convo.messages, message] };
  },

  // Phase 4/5 — verified PYQ ingestion and owner controls
  async createPaper(userId: string, p: PaperInput) {
    const [row] = await db().insert(previousYearPapers).values({
      examId: p.examId, year: p.year, examSession: p.examSession,
      paperCode: p.paperCode ?? null, sourceUrl: p.sourceUrl, sourceSha256: p.sourceSha256,
      subjectId: p.subjectId ?? null, totalQuestions: p.totalQuestions,
      status: "unverified", submittedBy: userId,
    }).returning();
    await db().insert(auditLogs).values({ actorId: userId, action: "paper.source_registered", entityType: "previous_year_papers", entityId: row.id });
    return row;
  },
  async listPapers() {
    return db().select().from(previousYearPapers).orderBy(desc(previousYearPapers.year)).limit(100);
  },
  async getPaper(id: string) {
    const [row] = await db().select().from(previousYearPapers).where(eq(previousYearPapers.id, id)).limit(1);
    if (!row) return null;
    const keys = await db().select().from(answerKeys).where(eq(answerKeys.paperId, id));
    return { ...row, answerKeys: keys };
  },
  async ingestPaperQuestions(userId: string, paperId: string, items: DigitizedQuestionInput[]) {
    const [paper] = await db().select().from(previousYearPapers).where(eq(previousYearPapers.id, paperId)).limit(1);
    if (!paper) return { inserted: 0 };
    let inserted = 0;
    for (const item of items) {
      const [row] = await db().insert(questions).values({
        examId: paper.examId, examVersionId: ACTIVE_EXAM_CONFIG.versionId,
        subjectId: paper.subjectId ?? "unknown", subjectName: paper.subjectId ?? "Unknown",
        chapterId: null, chapterName: null, topicId: null, topicName: null,
        questionType: "mcq", difficulty: "medium", stem: item.stem,
        options: item.options, correctOptionIds: item.correctOptionIds,
        explanation: item.explanation, sourceType: "official_pyq",
        verificationStatus: "digitized", sourceLabel: `Official NTA paper ${item.year} / ${item.examSession}`,
        sourceUrl: item.sourceUrl, sourceSha256: item.sourceSha256,
        answerKeyVersion: item.answerKeyVersion, examSession: item.examSession,
        questionNumber: item.questionNumber, setCode: item.setCode ?? null,
        shift: item.shift ?? null, language: item.language ?? null,
        ocrConfidence: item.ocrConfidence !== undefined ? String(item.ocrConfidence) : null,
        transcriptionMethod: item.transcriptionMethod, verifiedBy: userId,
        disputeFlag: item.disputeFlag ?? false, ambiguityNote: item.ambiguityNote ?? null,
        licenseNote: item.licenseNote, year: item.year, visibility: "draft",
      }).onConflictDoNothing().returning();
      if (!row) continue;
      inserted += 1;
      await db().insert(answerKeys).values({
        paperId, questionNumber: item.questionNumber,
        answer: item.correctOptionIds.join(","), keyStage: item.answerKeyVersion,
        sourceUrl: item.sourceUrl, disputeFlag: item.disputeFlag ?? false,
        ambiguityNote: item.ambiguityNote ?? null,
      });
    }
    await db().update(previousYearPapers).set({ status: "key_checked" }).where(eq(previousYearPapers.id, paperId));
    return { inserted };
  },
  async bulkImportQuestions(userId: string, items: DigitizedQuestionInput[]) {
    let inserted = 0;
    for (const item of items) {
      const [row] = await db().insert(questions).values({
        examId: ACTIVE_EXAM_CONFIG.examId, examVersionId: ACTIVE_EXAM_CONFIG.versionId,
        subjectId: "unknown", subjectName: "Imported", questionType: "mcq", difficulty: "medium",
        stem: item.stem, options: item.options, correctOptionIds: item.correctOptionIds,
        explanation: item.explanation, sourceType: "official_pyq", verificationStatus: "digitized",
        sourceUrl: item.sourceUrl, sourceSha256: item.sourceSha256,
        answerKeyVersion: item.answerKeyVersion, examSession: item.examSession,
        questionNumber: item.questionNumber, setCode: item.setCode ?? null, shift: item.shift ?? null,
        language: item.language ?? null, ocrConfidence: item.ocrConfidence !== undefined ? String(item.ocrConfidence) : null,
        transcriptionMethod: item.transcriptionMethod, verifiedBy: userId,
        disputeFlag: item.disputeFlag ?? false, ambiguityNote: item.ambiguityNote ?? null,
        licenseNote: item.licenseNote, year: item.year, visibility: "draft",
      }).onConflictDoNothing().returning();
      if (row) inserted += 1;
    }
    await db().insert(auditLogs).values({ actorId: userId, action: "questions.bulk_import", entityType: "questions", changes: { count: inserted } });
    return { inserted, skipped: items.length - inserted };
  },

  async publishPaper(userId: string, id: string) {
    const [paper] = await db().update(previousYearPapers).set({
      status: "published", verifiedBy: userId,
    }).where(eq(previousYearPapers.id, id)).returning();
    if (!paper) return null;
    await db().insert(contentApprovals).values({ contentType: "previous_year_paper", contentId: paper.id, submittedBy: userId, status: "approved", reviewerId: userId, reviewedAt: new Date() });
    await db().update(questions).set({ visibility: "published", verificationStatus: "owner_approved" })
      .where(and(eq(questions.sourceType, "official_pyq"), eq(questions.year, paper.year)));
    await db().insert(auditLogs).values({ actorId: userId, action: "paper.published", entityType: "previous_year_papers", entityId: paper.id });
    return paper;
  },
  async getLessonProgress(userId: string) {
    return db().select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
  },
  async setLessonProgress(userId: string, unitId: string, completed: boolean) {
    await db().insert(lessonProgress).values({ userId, unitId, completed, updatedAt: new Date() }).onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.unitId],
      set: { completed, updatedAt: new Date() },
    });
    return { userId, unitId, completed };
  },
  async adminOverview() {
    const [papers] = await db().select({ count: sql<number>`count(*)::int` }).from(previousYearPapers);
    const [bank] = await db().select({ count: sql<number>`count(*)::int` }).from(questions);
    const [results] = await db().select({ count: sql<number>`count(*)::int` }).from(examResults);
    const [usersCount] = await db().select({ count: sql<number>`count(*)::int` }).from(users);
    const [generations] = await db().select({ count: sql<number>`count(*)::int` }).from(aiGenerations);
    const audit = await db().select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(25);
    return {
      papers: papers.count, questions: bank.count, results: results.count,
      users: usersCount.count, generations: generations.count, audit,
    };
  },
};
