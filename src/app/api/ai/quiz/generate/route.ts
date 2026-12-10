import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { generateQuestions } from "@/lib/ai/generator";
import { validateQuestion } from "@/lib/validation";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";
import { rateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  examId: z.string().default(ACTIVE_EXAM_CONFIG.examId),
  subjectId: z.string().optional(),
  chapterId: z.string().optional(),
  topicId: z.string().optional(),
  count: z.union([z.literal(10), z.literal(20), z.literal(30), z.literal(50), z.literal(100), z.number().int().min(1).max(50)]).default(10),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  formats: z.array(z.enum(["mcq", "numerical", "assertion_reason", "statement", "match_following", "fill_blank"])).min(1).default(["mcq"]),
  timeLimitSec: z.number().int().min(60).max(7200).optional(),
  includePYQ: z.boolean().default(false),
  includeAI: z.boolean().default(true),
  includeWeakOnly: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    if (!rateLimit(`gen:${userId}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: { code: "RATE_LIMITED" } }, { status: 429 });
    }
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    }
    const outcome = await generateQuestions(parsed.data);
    const allStems = outcome.questions.map((q) => q.stem);
    const items = outcome.questions.map((q, index) => {
      const report = validateQuestion(q, allStems.filter((_, j) => j !== index));
      return { question: q, report };
    });
    const generation = await getStore().createGeneration(userId, {
      id: crypto.randomUUID(), examId: parsed.data.examId, request: parsed.data,
      result: { questions: items.map((i) => i.question) },
      validations: items.flatMap((i) => i.report.stages.map((s) => ({
        questionKey: i.question.id, stage: s.stage, result: s.passed ? "pass" : "fail", details: { issues: s.issues },
      }))),
      status: "completed", model: outcome.model ?? null, mode: outcome.mode,
    });
    return NextResponse.json({
      data: {
        jobId: generation.id, status: "completed", mode: outcome.mode, error: outcome.error,
        items: items.map((i) => ({ id: i.question.id, passed: i.report.passed, readyForReview: i.report.readyForReview, stages: i.report.stages })),
      },
    }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
