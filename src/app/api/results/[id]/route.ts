import { NextResponse } from "next/server";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const result = await getStore().getResult(await currentUserId(), id);
    if (!result) return NextResponse.json({ error: { code: "RESULT_NOT_FOUND" } }, { status: 404 });
    return NextResponse.json({ data: result });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
