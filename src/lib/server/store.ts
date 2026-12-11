import {
  getProfile as demoGetProfile, saveProfile as demoSaveProfile,
  recordAttempts as demoRecordAttempts, startSession as demoStartSession,
  getSession as demoGetSession, syncSession as demoSyncSession,
  submitSession as demoSubmitSession, getResult as demoGetResult,
  getStats as demoGetStats, getMistakes as demoGetMistakes,
  saveGeneration as demoSaveGeneration, getGeneration as demoGetGeneration,
  listGenerations as demoListGenerations, savePlan as demoSavePlan,
  getPlans as demoGetPlans, updatePlan as demoUpdatePlan,
  saveConversation as demoSaveConversation, getConversation as demoGetConversation,
  appendMessage as demoAppendMessage, savePaper as demoSavePaper,
  listPapers as demoListPapers, getPaper as demoGetPaper,
  publishPaper as demoPublishPaper,
  getLessonProgress as demoGetLessonProgress,
  setLessonProgress as demoSetLessonProgress,
  demoQuestions, demoConfig,
} from "./demo-store";
import { neonStore, type SessionInfo, type StoredResult } from "./neon-store";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";
import { isProductionData } from "./db";
import type { AttemptSource, Question, SessionScore, StudentProfile } from "@/lib/types";
import type { DigitizedQuestionInput, PaperInput } from "@/lib/pyq";

export interface AttemptInput {
  questionId: string;
  selected: string[];
  correct: boolean;
  timeSpentMs: number;
  source: string;
}

export interface Store {
  getQuestions(filter: { subject?: string; chapter?: string; topic?: string; source?: string; limit: number; cursor: number }): Promise<Question[]>;
  getQuestionsForUnit(unitId: string): Promise<Question[]>;
  getQuestionIds(): Promise<string[]>;
  getProfile(userId: string): Promise<StudentProfile | null>;
  saveProfile(userId: string, profile: StudentProfile): Promise<StudentProfile>;
  recordAttempts(userId: string, attempts: AttemptInput[]): Promise<{ recorded: number }>;
  startSession(userId: string, questionIds: string[], durationMinutes: number): Promise<SessionInfo>;
  getSession(userId: string, id: string): Promise<SessionInfo | null>;
  syncSession(userId: string, id: string, answers: SessionInfo["answers"]): Promise<SessionInfo | null>;
  submitSession(userId: string, id: string): Promise<StoredResult | null>;
  getResult(userId: string, id: string): Promise<StoredResult | null>;
  getStats(userId: string): Promise<Record<string, unknown>>;
  getMistakes(userId: string): Promise<Array<Record<string, unknown>>>;
  createGeneration(userId: string, record: Record<string, unknown>): Promise<Record<string, unknown>>;
  getGeneration(userId: string, id: string): Promise<Record<string, unknown> | null>;
  listGenerations(userId: string): Promise<Array<Record<string, unknown>>>;
  approveGeneratedQuestion(userId: string, generationId: string, key: string): Promise<Record<string, unknown> | null>;
  createPlan(userId: string, record: Record<string, unknown>): Promise<Record<string, unknown>>;
  getPlans(userId: string): Promise<Array<Record<string, unknown>>>;
  updatePlan(userId: string, id: string, tasks: Record<string, unknown>[]): Promise<Record<string, unknown> | null>;
  createConversation(userId: string, examId: string, title: string): Promise<Record<string, unknown>>;
  getConversation(userId: string, id: string): Promise<Record<string, unknown> | null>;
  appendMessage(userId: string, conversationId: string, message: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  createPaper(userId: string, paper: PaperInput): Promise<Record<string, unknown>>;
  listPapers(): Promise<Array<Record<string, unknown>>>;
  getPaper(id: string): Promise<Record<string, unknown> | null>;
  ingestPaperQuestions(userId: string, paperId: string, items: DigitizedQuestionInput[]): Promise<{ inserted: number }>;
  bulkImportQuestions(userId: string, items: DigitizedQuestionInput[]): Promise<{ inserted: number; skipped: number }>;
  publishPaper(userId: string, id: string): Promise<Record<string, unknown> | null>;
  adminOverview(): Promise<Record<string, unknown>>;
  getLessonProgress(userId: string): Promise<Array<Record<string, unknown>>>;
  setLessonProgress(userId: string, unitId: string, completed: boolean): Promise<Record<string, unknown>>;
}

const demoAdapter: Store = {
  getQuestions: async (f) => demoQuestions().filter((q) =>
    (!f.subject || q.subjectId === f.subject) &&
    (!f.chapter || q.chapterId === f.chapter) &&
    (!f.topic || q.topicId === f.topic) &&
    (!f.source || q.sourceType === f.source),
  ).slice(f.cursor, f.cursor + f.limit),
  getQuestionsForUnit: async (unitId) => demoQuestions().filter((q) => q.chapterId === unitId).slice(0, 20),
  getQuestionIds: async () => demoQuestions().slice(0, 180).map((q) => q.id),
  getProfile: () => demoGetProfile(),
  saveProfile: (_userId, profile) => demoSaveProfile(profile),
  recordAttempts: (_userId, attempts) => demoRecordAttempts(attempts.map((a) => ({
    ...a, source: a.source as AttemptSource, at: new Date().toISOString(), id: crypto.randomUUID(),
    subjectId: demoQuestions().find((q) => q.id === a.questionId)?.subjectId ?? "unknown",
    subjectName: demoQuestions().find((q) => q.id === a.questionId)?.subjectName ?? "Unknown",
    chapterName: demoQuestions().find((q) => q.id === a.questionId)?.chapterName,
    topicName: demoQuestions().find((q) => q.id === a.questionId)?.topicName,
    difficulty: demoQuestions().find((q) => q.id === a.questionId)?.difficulty ?? "medium",
  }))),
  startSession: (_userId, questionIds, durationMinutes) => demoStartSession(questionIds, durationMinutes),
  getSession: (_userId, id) => demoGetSession(id),
  syncSession: (_userId, id, answers) => demoSyncSession(id, answers),
  submitSession: async (userId, id) => {
    const result = await demoSubmitSession(id);
    if (!result) return null;
    return demoAdapter.getResult(userId, result.id);
  },
  getResult: async (_userId, id) => {
    const result = await demoGetResult(id);
    if (!result) return null;
    const qs = demoQuestions();
    const review = (result.score as SessionScore).perQuestion.map((p) => {
      const q = qs.find((item) => item.id === p.questionId);
      return { ...p, stem: q?.stem, explanation: q?.explanation, subject: q?.subjectName, sourceType: q?.sourceType, answerText: q?.answerText };
    });
    return { ...result, review, markingScheme: demoConfig().markingScheme };
  },
  getStats: () => demoGetStats(),
  getMistakes: async () => (await demoGetMistakes()) as unknown as Array<Record<string, unknown>>,
  createGeneration: async (_userId, record) => demoSaveGeneration({ ...record, id: record.id ?? crypto.randomUUID() }),
  getGeneration: (_userId, id) => demoGetGeneration(id),
  listGenerations: () => demoListGenerations(),
  approveGeneratedQuestion: async (_userId, generationId, key) => {
    const generation = await demoGetGeneration(generationId);
    if (!generation) return null;
    const questions = (generation.result as { questions?: Question[] } | undefined)?.questions ?? [];
    const q = questions.find((item) => item.id === key);
    if (!q) return null;
    demoQuestions().push({ ...q, verificationStatus: "owner_approved", visibility: "published" } as Question);
    return { id: q.id, approvedBy: _userId };
  },
  createPlan: async (_userId, record) => demoSavePlan({ ...record, id: record.id ?? crypto.randomUUID() }),
  getPlans: () => demoGetPlans(),
  updatePlan: (_userId, id, tasks) => demoUpdatePlan(id, tasks),
  createConversation: async (_userId, examId, title) => demoSaveConversation({ id: crypto.randomUUID(), examId, title, messages: [] }),
  getConversation: (_userId, id) => demoGetConversation(id),
  appendMessage: (_userId, id, message) => demoAppendMessage(id, message),
  createPaper: async (_userId, paper) => demoSavePaper({ ...paper, id: crypto.randomUUID(), status: "unverified" }),
  listPapers: demoListPapers,
  getPaper: demoGetPaper,
  ingestPaperQuestions: async (userId, paperId, items) => {
    const paper = await demoGetPaper(paperId);
    if (!paper) return { inserted: 0 };
    for (const item of items) {
      demoQuestions().push({
        id: `pyq_${crypto.randomUUID()}`, examId: String(paper.examId), examVersionId: demoConfig().versionId,
        subjectId: String(paper.subjectId ?? "unknown"), subjectName: String(paper.subjectId ?? "Unknown"),
        chapterId: undefined, chapterName: item.stem ? "Unmapped chapter" : undefined,
        topicId: undefined, topicName: undefined, type: "mcq", difficulty: "medium",
        stem: item.stem, options: item.options, correctOptionIds: item.correctOptionIds,
        explanation: item.explanation, sourceType: "official_pyq", verificationStatus: "digitized",
        sourceUrl: item.sourceUrl, sourceLabel: `Official NTA paper ${item.year} / ${item.examSession}`,
        year: item.year, questionNumber: item.questionNumber, dropped: item.disputeFlag ?? false,
      } as Question);
    }
    paper.status = "key_checked";
    return { inserted: items.length };
  },
  bulkImportQuestions: async (_userId, items) => {
    const existing = new Set(demoQuestions().map((q) => q.stem.trim().toLowerCase()));
    let inserted = 0;
    for (const item of items) {
      const stem = item.stem.trim().toLowerCase();
      if (existing.has(stem)) continue;
      existing.add(stem);
      demoQuestions().push({
        id: `pyq_${crypto.randomUUID()}`, examId: ACTIVE_EXAM_CONFIG.examId, examVersionId: demoConfig().versionId,
        subjectId: "unknown", subjectName: "Imported", type: "mcq", difficulty: "medium",
        stem: item.stem, options: item.options, correctOptionIds: item.correctOptionIds,
        explanation: item.explanation, sourceType: "official_pyq", verificationStatus: "digitized",
        sourceUrl: item.sourceUrl, sourceLabel: `Imported official paper ${item.year}`,
        year: item.year, questionNumber: item.questionNumber, dropped: item.disputeFlag ?? false,
      } as Question);
      inserted += 1;
    }
    return { inserted, skipped: items.length - inserted };
  },
  publishPaper: async (userId, id) => demoPublishPaper(id),
  getLessonProgress: (_userId) => demoGetLessonProgress(_userId),
  setLessonProgress: (userId, unitId, completed) => demoSetLessonProgress(userId, unitId, completed),
  adminOverview: async () => ({
    questions: demoQuestions().length,
    papers: (await demoListPapers()).length,
    results: 0, users: 1, generations: (await demoListGenerations()).length, audit: [],
  }),
};

/** Single entry point: local demo adapter or Neon production adapter. */
export function getStore(): Store {
  return isProductionData() ? neonStore : demoAdapter;
}
