import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, requireOwner, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { validatePaper } from "@/lib/pyq";

const schema = z.object({
  examId: z.string(), year: z.number().int(),
  examSession: z.enum(["main", "re_examination", "phase_1", "phase_2"]),
  paperCode: z.string().optional(), sourceUrl: z.string().url(),
  sourceSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  subjectId: z.string().optional(), totalQuestions: z.number().int().min(1).max(200),
});

export async function GET() {
  try {
    await requireOwner();
    return NextResponse.json({ data: await getStore().listPapers() });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN" } }, { status: 403 });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireOwner();
    const userId = await currentUserId();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    const issues = validatePaper(parsed.data);
    if (issues.length) return NextResponse.json({ error: { code: "PROVENANCE_FAILED", issues } }, { status: 422 });
    return NextResponse.json({ data: await getStore().createPaper(userId, parsed.data) }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN" } }, { status: 403 });
    throw e;
  }
}
