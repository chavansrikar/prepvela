import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore } from "@/lib/server/store";

const query = z.object({
  subject: z.string().optional(),
  chapter: z.string().optional(),
  topic: z.string().optional(),
  source: z.enum(["official_pyq", "expert_authored", "ai_generated"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.coerce.number().int().min(0).default(0),
});

export async function GET(req: NextRequest) {
  const parsed = query.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
  const { limit, cursor } = parsed.data;
  const data = await getStore().getQuestions({ ...parsed.data, limit, cursor });
  return NextResponse.json({
    data,
    meta: { nextCursor: data.length === limit ? cursor + limit : null },
  });
}
