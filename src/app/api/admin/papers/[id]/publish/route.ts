import { NextResponse } from "next/server";
import { currentUserId, requireOwner, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireOwner();
    const userId = await currentUserId();
    const { id } = await ctx.params;
    const paper = await getStore().getPaper(id);
    if (!paper) return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
    if (paper.status === "unverified" || paper.status === "digitized") {
      return NextResponse.json({ error: { code: "NOT_READY", message: "Paper must be key-checked before publication." } }, { status: 422 });
    }
    return NextResponse.json({ data: await getStore().publishPaper(userId, id) });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN" } }, { status: 403 });
    throw e;
  }
}
