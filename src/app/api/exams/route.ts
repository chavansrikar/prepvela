import { NextResponse } from "next/server";
import { EXAM_CONFIGS } from "@/lib/seed/exams";

export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({ data: EXAM_CONFIGS });
}
