import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, requireOwner, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { validateQuestion } from "@/lib/validation";

const schema = z.object({ questionKey: z.string().min(1) });

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireOwner();
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR" } }, { status: 400 });
    const job = await getStore().getGeneration(userId, id);
    if (!job) return NextResponse.json({ error: { code: "JOB_NOT_FOUND" } }, { status: 404 });
    const questions = (job.result as { questions?: Array<Record<string, unknown>> } | undefined)?.questions ?? [];
    const candidate = questions.find((q) => String(q.id) === parsed.data.questionKey);
    if (!candidate) return NextResponse.json({ error: { code: "QUESTION_NOT_FOUND" } }, { status: 404 });
    const report = validateQuestion(candidate as never);
    if (!report.readyForReview) {
      return NextResponse.json({ error: { code: "VALIDATION_FAILED", details: report.stages.filter((s) => !s.passed) } }, { status: 422 });
    }
    const approved = await getStore().approveGeneratedQuestion(userId, id, parsed.data.questionKey);
    return NextResponse.json({ data: approved }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN", message: "Only the owner can publish generated questions." } }, { status: 403 });
    throw e;
  }
}
