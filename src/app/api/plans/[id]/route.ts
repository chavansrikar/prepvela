import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

const schema = z.object({
  tasks: z.array(z.object({
    id: z.string(), date: z.string(), title: z.string(),
    type: z.enum(["study", "practice", "revision", "mock"]),
    done: z.boolean(),
    topicId: z.string().optional(), subjectId: z.string().optional(),
  })),
});

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR" } }, { status: 400 });
    const plan = await getStore().updatePlan(userId, id, parsed.data.tasks);
    if (!plan) return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
    return NextResponse.json({ data: plan });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
