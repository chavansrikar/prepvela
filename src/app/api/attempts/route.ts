import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

const attemptSchema = z.object({
  questionId: z.string(),
  selected: z.array(z.string()).default([]),
  correct: z.boolean(),
  timeSpentMs: z.number().int().min(0).default(0),
  source: z.enum(["topic_practice", "chapter_practice", "pyq", "full_mock", "sectional_mock", "ai_quiz", "custom", "daily_challenge"]),
});
const batchSchema = z.object({ attempts: z.array(attemptSchema).min(1).max(100) });

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    const body = await req.json().catch(() => null);
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    }
    return NextResponse.json({ data: await getStore().recordAttempts(userId, parsed.data.attempts) }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
