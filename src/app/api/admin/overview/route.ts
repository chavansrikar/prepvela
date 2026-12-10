import { NextResponse } from "next/server";
import { requireOwner, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";

export async function GET() {
  try {
    await requireOwner();
    return NextResponse.json({ data: await getStore().adminOverview() });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "FORBIDDEN" } }, { status: 403 });
    throw e;
  }
}
