import { NextResponse } from "next/server";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { SYLLABUS_UNITS } from "@/lib/seed/exams";

export async function GET(_req: Request, ctx: { params: Promise<{ unitId: string }> }) {
  try {
    const userId = await currentUserId();
    const { unitId } = await ctx.params;
    const unit = SYLLABUS_UNITS.find((u) => u.id === unitId);
    if (!unit) return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
    const questions = await getStore().getQuestionsForUnit(unitId);
    const progress = await getStore().getLessonProgress(userId);
    const done = progress.find((p) => String(p.unitId) === unitId)?.completed ?? false;
    const keyPoints = questions.slice(0, 5).map((q) => `${q.topicName ?? q.chapterName ?? "Concept"}: ${q.explanation}`);
    return NextResponse.json({
      data: {
        unit, completed: Boolean(done),
        objectives: [
          `Understand the core ideas of ${unit.name}`,
          `Apply concepts from ${unit.name} to NEET-style questions`,
          `Review mistakes and revise the topics you find difficult`,
        ],
        keyPoints: keyPoints.length ? keyPoints : ["Official NTA/NMC syllabus source linked below. Practice questions will appear here once published."],
        questions: questions.map((q) => ({ id: q.id, stem: q.stem, difficulty: q.difficulty, sourceType: q.sourceType })),
        sourceUrl: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf",
      },
    });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
