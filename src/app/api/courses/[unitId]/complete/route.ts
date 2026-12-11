import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

const schema = z.object({ completed: z.boolean() });

export async function POST(req: NextRequest, ctx: { params: Promise<{ unitId: string }> }) {
  try {
    const userId = await currentUserId();
    const { unitId } = await ctx.params;
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR" } }, { status: 400 });
    return NextResponse.json({ data: await getStore().setLessonProgress(userId, unitId, parsed.data.completed) });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
