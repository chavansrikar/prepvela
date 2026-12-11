import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth().catch(() => null);
  return NextResponse.json({ data: session?.user ?? null });
}
