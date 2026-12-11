/**
 * LOCAL DEMO ADAPTER — not for production.
 * Provides a persistent, file-backed store so the full product journey can be
 * exercised without Supabase credentials. Production uses Supabase + RLS.
 * All content here is expert-authored sample content, never fabricated PYQs.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { SAMPLE_QUESTIONS, ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";
import { PRACTICE_BANK } from "@/lib/seed/practice-bank";
import { EXPANDED_BANK } from "@/lib/seed/expanded-bank";
import { VARIED_BANK } from "@/lib/seed/varied-bank";
import { scoreQuestion, scoreSession } from "@/lib/scoring";
import { localDate, mergeActivity, computeStreak, isMeaningful } from "@/lib/streak";
import type { ExamConfig, Question, ResponseAnswer, SessionScore, StudentProfile, AttemptSource } from "@/lib/types";

const FILE = path.join(process.cwd(), ".data", "demo.json");
const DEMO_USER = "00000000-0000-4000-8000-000000000099";
const EXAM_ID = "00000000-0000-4000-8000-000000000001";
const DEFAULT_THRESHOLDS = { minQuestions: 10, minStudySeconds: 1200, minTests: 0 };

export interface DemoAttempt {
  id: string;
  questionId: string;
  selected: string[];
  correct: boolean;
  timeSpentMs: number;
  source: AttemptSource;
  at: string;
  subjectId: string;
  subjectName: string;
  chapterName?: string;
  topicName?: string;
  difficulty: string;
}

export interface DemoSession {
  id: string;
  questionIds: string[];
  answers: Record<string, ResponseAnswer>;
  startedAt: string;
  endsAt: string;
  status: "active" | "submitted";
  examVersionId: string;
}

interface State {
  profile: StudentProfile | null;
  attempts: DemoAttempt[];
  sessions: Record<string, DemoSession>;
  results: Array<{ id: string; sessionId: string; at: string; score: SessionScore }>;
  activity: Array<{ activityDate: string; questionsSolved: number; studySeconds: number; testsCompleted: number; meaningfulActivity: boolean }>;
  generations: Array<Record<string, unknown>>;
  plans: Array<Record<string, unknown>>;
  conversations: Array<Record<string, unknown>>;
  papers: Array<Record<string, unknown>>;
  users: Array<{ id: string; email: string; passwordHash: string; fullName: string; role: string }>;
  lessonProgress: Array<{ userId: string; unitId: string; completed: boolean; updatedAt: string }>;
}

const emptyState = (): State => ({
  profile: null,
  attempts: [],
  sessions: {},
  results: [],
  activity: [],
  generations: [],
  plans: [],
  conversations: [],
  papers: [],
  users: [],
  lessonProgress: [],
});

let memory: State | null = null;
let memoryAt = 0;
const CACHE_MS = 15_000;

const BLOB_PATH = "prepvela-state.json";
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const blobAuth = () =>
  process.env.BLOB_READ_WRITE_TOKEN ? { token: process.env.BLOB_READ_WRITE_TOKEN } : {};

async function read(): Promise<State> {
  if (memory && Date.now() - memoryAt < CACHE_MS) return memory;
  if (useBlob()) {
    try {
      const blob = await get(BLOB_PATH, { access: "private", ...blobAuth() });
      memory = blob?.stream
        ? { ...emptyState(), ...JSON.parse(await new Response(blob.stream).text()) }
        : emptyState();
    } catch {
      memory = emptyState();
    }
  } else {
    try {
      memory = { ...emptyState(), ...JSON.parse(await fs.readFile(FILE, "utf8")) };
    } catch {
      memory = emptyState();
    }
  }
  memoryAt = Date.now();
  return memory!;
}

async function write(state: State) {
  memory = state;
  memoryAt = Date.now();
  const payload = JSON.stringify(state, null, 2);
  if (useBlob()) {
    await put(BLOB_PATH, payload, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      ...blobAuth(),
    });
    return;
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, payload, "utf8");
}

export const demoConfig = (): ExamConfig => ACTIVE_EXAM_CONFIG;
const localBank: Question[] = [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK];
export const demoQuestions = (): Question[] => localBank;

export async function getProfile(): Promise<StudentProfile | null> {
  return (await read()).profile;
}

export async function saveProfile(profile: StudentProfile): Promise<StudentProfile> {
  const state = await read();
  state.profile = profile;
  await write(state);
  return profile;
}

export async function recordAttempts(attempts: DemoAttempt[]): Promise<{ recorded: number }> {
  const state = await read();
  state.attempts.push(...attempts);
  const tz = state.profile?.timeZone ?? "Asia/Kolkata";
  const today = localDate(new Date().toISOString(), tz);
  const existing = state.activity.find((a) => a.activityDate === today);
  const merged = mergeActivity(existing, {
    activityDate: today,
    questionsSolved: attempts.length,
    studySeconds: Math.round(attempts.reduce((s, a) => s + a.timeSpentMs, 0) / 1000),
    testsCompleted: 0,
  }, DEFAULT_THRESHOLDS);
  state.activity = [...state.activity.filter((a) => a.activityDate !== today), merged].sort((a, b) =>
    a.activityDate.localeCompare(b.activityDate),
  );
  await write(state);
  return { recorded: attempts.length };
}

export async function startSession(questionIds: string[], durationMinutes: number): Promise<DemoSession> {
  const state = await read();
  const id = crypto.randomUUID();
  const session: DemoSession = {
    id,
    questionIds,
    answers: {},
    startedAt: new Date().toISOString(),
    endsAt: new Date(Date.now() + durationMinutes * 60_000).toISOString(),
    status: "active",
    examVersionId: demoConfig().versionId,
  };
  state.sessions[id] = session;
  await write(state);
  return session;
}

export async function getSession(id: string): Promise<DemoSession | null> {
  return (await read()).sessions[id] ?? null;
}

export async function syncSession(id: string, answers: Record<string, ResponseAnswer>): Promise<DemoSession | null> {
  const state = await read();
  const session = state.sessions[id];
  if (!session || session.status !== "active") return null;
  session.answers = { ...session.answers, ...answers };
  await write(state);
  return session;
}

export async function submitSession(id: string): Promise<{ id: string; score: SessionScore } | null> {
  const state = await read();
  const session = state.sessions[id];
  if (!session || session.status === "submitted") return null;
  session.status = "submitted";
  const questions = localBank.filter((q) => session.questionIds.includes(q.id));
  const answers = Object.values(session.answers);
  const score = scoreSession(questions, answers, demoConfig());
  const resultId = crypto.randomUUID();
  state.results.push({ id: resultId, sessionId: id, at: new Date().toISOString(), score });
  const tz = state.profile?.timeZone ?? "Asia/Kolkata";
  const today = localDate(new Date().toISOString(), tz);
  const existing = state.activity.find((a) => a.activityDate === today);
  const merged = mergeActivity(existing, {
    activityDate: today,
    questionsSolved: 0,
    studySeconds: score.timeSeconds,
    testsCompleted: 1,
  }, DEFAULT_THRESHOLDS);
  state.activity = [...state.activity.filter((a) => a.activityDate !== today), merged];
  state.attempts.push(
    ...questions.map((q) => {
      const a = session.answers[q.id];
      const correct = scoreQuestion(q, a, demoConfig().markingScheme[q.type]).outcome === "correct";
      return {
        id: crypto.randomUUID(), questionId: q.id, selected: a?.selectedOptionIds ?? [], correct,
        timeSpentMs: a?.timeSpentMs ?? 0, source: "full_mock" as AttemptSource, at: new Date().toISOString(),
        subjectId: q.subjectId, subjectName: q.subjectName, chapterName: q.chapterName,
        topicName: q.topicName, difficulty: q.difficulty,
      };
    }),
  );
  await write(state);
  return { id: resultId, score };
}

export async function getResult(id: string) {
  return (await read()).results.find((r) => r.id === id) ?? null;
}

export async function getStats() {
  const state = await read();
  const attempts = state.attempts;
  const correct = attempts.filter((a) => a.correct).length;
  const unique = new Set(attempts.map((a) => a.questionId)).size;
  const bySubject = new Map<string, { total: number; correct: number }>();
  for (const a of attempts) {
    const b = bySubject.get(a.subjectName) ?? { total: 0, correct: 0 };
    b.total += 1;
    if (a.correct) b.correct += 1;
    bySubject.set(a.subjectName, b);
  }
  const tz = state.profile?.timeZone ?? "Asia/Kolkata";
  const streak = computeStreak(state.activity, localDate(new Date().toISOString(), tz));
  return {
    totalAttempts: attempts.length,
    uniqueQuestions: unique,
    correct,
    incorrect: attempts.length - correct,
    accuracy: attempts.length ? Math.round((correct / attempts.length) * 1000) / 10 : 0,
    bySubject: [...bySubject.entries()].map(([label, v]) => ({
      label, ...v, accuracy: v.total ? Math.round((v.correct / v.total) * 1000) / 10 : 0,
    })),
    testsCompleted: state.results.length,
    averageScore: state.results.length
      ? Math.round((state.results.reduce((s, r) => s + r.score.totalScore, 0) / state.results.length) * 10) / 10
      : 0,
    streak,
    activity: state.activity,
    results: state.results.map((r) => ({ id: r.id, at: r.at, totalScore: r.score.totalScore, maxScore: r.score.maxScore })),
  };
}

export async function getMistakes() {
  const state = await read();
  const wrong = new Map<string, DemoAttempt>();
  for (const a of state.attempts.filter((a) => !a.correct)) wrong.set(a.questionId, a);
  return [...wrong.values()];
}

export async function isDemoMode() {
  return process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
}

export async function saveGeneration(record: Record<string, unknown>) {
  const state = await read();
  state.generations.push(record);
  await write(state);
  return record;
}
export async function getGeneration(id: string) {
  return (await read()).generations.find((g) => g.id === id) ?? null;
}
export async function listGenerations() {
  return (await read()).generations;
}
export async function savePlan(record: Record<string, unknown>) {
  const state = await read();
  state.plans.push(record);
  await write(state);
  return record;
}
export async function getPlans() {
  return (await read()).plans;
}
export async function updatePlan(id: string, tasks: unknown[]) {
  const state = await read();
  const plan = state.plans.find((p) => p.id === id);
  if (!plan) return null;
  plan.tasks = tasks;
  await write(state);
  return plan;
}
export async function saveConversation(record: Record<string, unknown>) {
  const state = await read();
  state.conversations.push(record);
  await write(state);
  return record;
}
export async function getConversation(id: string) {
  return (await read()).conversations.find((c) => c.id === id) ?? null;
}
export async function savePaper(record: Record<string, unknown>) {
  const state = await read();
  state.papers.push(record);
  await write(state);
  return record;
}
export async function getPaper(id: string) {
  return (await read()).papers.find((p) => p.id === id) ?? null;
}
export async function listPapers() {
  return (await read()).papers;
}
export async function publishPaper(id: string) {
  const state = await read();
  const paper = state.papers.find((p) => p.id === id);
  if (!paper) return null;
  paper.status = "published";
  await write(state);
  return paper;
}

export async function createDemoUser(email: string, passwordHash: string, fullName: string) {
  const state = await read();
  const existing = state.users.find((u) => u.email === email);
  if (existing) return null;
  const user = { id: crypto.randomUUID(), email, passwordHash, fullName, role: "student" };
  state.users.push(user);
  await write(state);
  return user;
}

export async function findDemoUser(email: string) {
  return (await read()).users.find((u) => u.email === email) ?? null;
}

export async function setLessonProgress(userId: string, unitId: string, completed: boolean) {
  const state = await read();
  const found = state.lessonProgress.find((p) => p.userId === userId && p.unitId === unitId);
  if (found) { found.completed = completed; found.updatedAt = new Date().toISOString(); }
  else state.lessonProgress.push({ userId, unitId, completed, updatedAt: new Date().toISOString() });
  await write(state);
  return { userId, unitId, completed };
}

export async function getLessonProgress(userId: string) {
  return (await read()).lessonProgress.filter((p) => p.userId === userId);
}

export async function appendMessage(conversationId: string, message: Record<string, unknown>) {
  const state = await read();
  const convo = state.conversations.find((c) => c.id === conversationId);
  if (!convo) return null;
  convo.messages = [...((convo.messages as unknown[]) ?? []), message];
  await write(state);
  return convo;
}
