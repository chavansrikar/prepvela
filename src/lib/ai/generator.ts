import { SAMPLE_QUESTIONS, ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";
import { PRACTICE_BANK } from "@/lib/seed/practice-bank";
import { EXPANDED_BANK } from "@/lib/seed/expanded-bank";
import { VARIED_BANK } from "@/lib/seed/varied-bank";
import { complete, aiConfigured } from "./provider";
import type { Difficulty, Question, QuestionType } from "@/lib/types";

export interface GenerationRequest {
  examId: string;
  subjectId?: string;
  chapterId?: string;
  topicId?: string;
  count: number;
  difficulty: Difficulty;
  formats: QuestionType[];
  timeLimitSec?: number;
  includePYQ?: boolean;
  includeAI?: boolean;
  includeWeakOnly?: boolean;
}

export interface GenerationOutcome {
  questions: Question[];
  mode: "provider" | "offline_template";
  model?: string;
  error?: string;
}

const SYSTEM = `You are a question author for an exam-preparation platform.
Return ONLY a JSON object with key "questions", an array of question objects.
Each object: id (string), stem (string), options (array of {id,label,text} with exactly four options),
correctOptionIds (array with exactly one id), explanation (string, at least 40 characters,
explains reasoning without leaking the option letter), difficulty ("easy"|"medium"|"hard"),
subjectId, subjectName, chapterId, chapterName, topicId, topicName.
Never claim the question is an official previous-year paper. Do not invent citations.`;

export async function generateQuestions(req: GenerationRequest): Promise<GenerationOutcome> {
  if (!aiConfigured()) {
    const bank = [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK];
    const templates = bank.filter((q) =>
      (!req.subjectId || q.subjectId === req.subjectId) &&
      (!req.chapterId || q.chapterId === req.chapterId) &&
      (!req.topicId || q.topicId === req.topicId),
    );
    const pool = templates.length ? templates : bank;
    const questions = Array.from({ length: req.count }, (_, i) => {
      const base = pool[i % pool.length];
      return {
        ...base,
        id: `gen_${crypto.randomUUID()}`,
        stem: `Practice variant ${i + 1}: ${base.stem}`,
        difficulty: req.difficulty,
        sourceType: "ai_generated" as const,
        verificationStatus: "unverified" as const,
        sourceLabel: "Offline template — not an official PYQ and not a live model output",
        examVersionId: ACTIVE_EXAM_CONFIG.versionId,
      };
    });
    return { questions, mode: "offline_template", error: "AI_API_KEY not configured; deterministic labelled templates used" };
  }

  const prompt = JSON.stringify({
    exam: ACTIVE_EXAM_CONFIG.name,
    version: ACTIVE_EXAM_CONFIG.versionLabel,
    subjectId: req.subjectId, chapterId: req.chapterId, topicId: req.topicId,
    count: req.count, difficulty: req.difficulty, formats: req.formats,
  });
  const result = await complete([
    { role: "system", content: SYSTEM },
    { role: "user", content: prompt },
  ], { json: true, maxTokens: 4000 });
  if (!result.text) {
    return { questions: [], mode: "provider", model: result.model, error: result.error ?? "No output from provider" };
  }
  try {
    const parsed = JSON.parse(result.text) as { questions?: Question[] };
    const questions = (parsed.questions ?? []).map((q) => ({
      ...q,
      id: `gen_${crypto.randomUUID()}`,
      examId: ACTIVE_EXAM_CONFIG.examId,
      examVersionId: ACTIVE_EXAM_CONFIG.versionId,
      type: req.formats[0] ?? "mcq",
      sourceType: "ai_generated" as const,
      verificationStatus: "unverified" as const,
      sourceLabel: `AI generated · ${result.model ?? "unknown model"} · requires review`,
      explanation: q.explanation ?? "",
    }));
    return { questions, mode: "provider", model: result.model };
  } catch {
    return { questions: [], mode: "provider", model: result.model, error: "Provider output was not valid JSON" };
  }
}
