import { NextRequest, NextResponse } from "next/server";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const key = req.headers.get("idempotency-key");
    const session = await getStore().getSession(userId, id);
    if (!session) return NextResponse.json({ error: { code: "SESSION_NOT_FOUND" } }, { status: 404 });
    if (session.status === "submitted") {
      return NextResponse.json({ error: { code: "ALREADY_SUBMITTED" } }, { status: 409 });
    }
    const result = await getStore().submitSession(userId, id);
    if (!result) return NextResponse.json({ error: { code: "SUBMIT_FAILED" } }, { status: 500 });
    return NextResponse.json({
      data: {
        resultId: result.id, totalScore: result.score.totalScore, maxScore: result.score.maxScore,
        correct: result.score.correct, incorrect: result.score.incorrect, unanswered: result.score.unanswered,
        idempotencyKey: key ?? null, reportUrl: `/results/${result.id}`,
      },
    });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
