import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";

const schema = z.object({ questionIds: z.array(z.string()).min(1).max(200).optional() });

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    const body = await req.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    }
    const ids = parsed.data.questionIds ?? await getStore().getQuestionIds();
    if (ids.length === 0) {
      return NextResponse.json({ error: { code: "NO_QUESTIONS", message: "No published questions are available." } }, { status: 409 });
    }
    const session = await getStore().startSession(userId, ids, ACTIVE_EXAM_CONFIG.durationMinutes);
    return NextResponse.json({
      data: {
        sessionId: session.id, serverTimeMs: Date.now(), endsAtMs: Date.parse(session.endsAt),
        questionIds: session.questionIds,
      },
    }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
