import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

const schema = z.object({
  syncVersion: z.number().int().min(0),
  answers: z.record(z.string(), z.object({
    selectedOptionIds: z.array(z.string()),
    timeSpentMs: z.number().int().min(0),
    visited: z.boolean().default(true),
    markedForReview: z.boolean().default(false),
  })),
});

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    }
    const answers = Object.fromEntries(
      Object.entries(parsed.data.answers).map(([questionId, a]) => [questionId, { ...a, questionId }]),
    );
    const session = await getStore().syncSession(userId, id, answers);
    if (!session) return NextResponse.json({ error: { code: "SESSION_NOT_FOUND" } }, { status: 404 });
    return NextResponse.json({
      data: { applied: Object.keys(answers), conflicts: [], serverTimeMs: Date.now(), syncVersion: parsed.data.syncVersion },
    });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
