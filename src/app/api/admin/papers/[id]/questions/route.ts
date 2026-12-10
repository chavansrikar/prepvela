import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, requireOwner, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { validateDigitizedQuestion } from "@/lib/pyq";

const itemSchema = z.object({
  year: z.number().int(), examSession: z.string(), setCode: z.string().optional(),
  shift: z.string().optional(), language: z.string().optional(), questionNumber: z.number().int(),
  stem: z.string().min(10), options: z.array(z.object({ id: z.string(), label: z.string(), text: z.string() })).min(4),
  correctOptionIds: z.array(z.string()).min(1), explanation: z.string().min(40),
  sourceUrl: z.string().url(), sourceSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  answerKeyVersion: z.enum(["provisional", "final", "none_available"]),
  transcriptionMethod: z.enum(["ocr+human_review", "manual_double_entry"]),
  ocrConfidence: z.number().min(0).max(1).optional(), verifier: z.string().min(2),
  disputeFlag: z.boolean().optional(), ambiguityNote: z.string().optional(), licenseNote: z.string().min(5),
});

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireOwner();
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    const parsed = z.object({ questions: z.array(itemSchema).min(1).max(200) }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    const failures = parsed.data.questions.map((q, i) => ({ index: i, issues: validateDigitizedQuestion(q) })).filter((f) => f.issues.length);
    if (failures.length) return NextResponse.json({ error: { code: "PROVENANCE_FAILED", failures } }, { status: 422 });
    return NextResponse.json({ data: await getStore().ingestPaperQuestions(userId, id, parsed.data.questions) }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN" } }, { status: 403 });
    throw e;
  }
}
