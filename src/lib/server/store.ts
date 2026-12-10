import {
  getProfile as demoGetProfile, saveProfile as demoSaveProfile,
  recordAttempts as demoRecordAttempts, startSession as demoStartSession,
  getSession as demoGetSession, syncSession as demoSyncSession,
  submitSession as demoSubmitSession, getResult as demoGetResult,
  getStats as demoGetStats, getMistakes as demoGetMistakes,
  demoQuestions, demoConfig,
} from "./demo-store";
import { neonStore, type SessionInfo, type StoredResult } from "./neon-store";
import { isProductionData } from "./db";
import type { AttemptSource, Question, SessionScore, StudentProfile } from "@/lib/types";

export interface AttemptInput {
  questionId: string;
  selected: string[];
  correct: boolean;
  timeSpentMs: number;
  source: string;
}

export interface Store {
  getQuestions(filter: { subject?: string; chapter?: string; topic?: string; source?: string; limit: number; cursor: number }): Promise<Question[]>;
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
}

const demoAdapter: Store = {
  getQuestions: async (f) => demoQuestions().filter((q) =>
    (!f.subject || q.subjectId === f.subject) &&
    (!f.chapter || q.chapterId === f.chapter) &&
    (!f.topic || q.topicId === f.topic) &&
    (!f.source || q.sourceType === f.source),
  ).slice(f.cursor, f.cursor + f.limit),
  getQuestionIds: async () => demoQuestions().map((q) => q.id),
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
      return { ...p, stem: q?.stem, explanation: q?.explanation, subject: q?.subjectName, sourceType: q?.sourceType };
    });
    return { ...result, review, markingScheme: demoConfig().markingScheme };
  },
  getStats: () => demoGetStats(),
  getMistakes: async () => (await demoGetMistakes()) as unknown as Array<Record<string, unknown>>,
};

/** Single entry point: local demo adapter or Neon production adapter. */
export function getStore(): Store {
  return isProductionData() ? neonStore : demoAdapter;
}
