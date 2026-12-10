import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { generatePlan } from "@/lib/planner";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";

const schema = z.object({
  examId: z.string().default(ACTIVE_EXAM_CONFIG.examId),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dailyHours: z.number().min(0.5).max(16).default(2),
  availableDays: z.array(z.number().int().min(0).max(6)).min(1).default([0, 1, 2, 3, 4, 5, 6]),
  weakTopics: z.array(z.string()).default([]),
  completedChapters: z.array(z.string()).default([]),
  revisionFrequencyDays: z.number().int().min(1).max(30).default(7),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    if (Date.parse(parsed.data.targetDate) <= Date.now()) {
      return NextResponse.json({ error: { code: "INVALID_TARGET_DATE" } }, { status: 400 });
    }
    const { config, tasks } = generatePlan(parsed.data);
    const plan = await getStore().createPlan(userId, { examId: parsed.data.examId, config, tasks, status: "active" });
    return NextResponse.json({ data: plan }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
