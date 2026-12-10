import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import type { StudentProfile } from "@/lib/types";

const profileSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  preferredLanguage: z.string().default("en"),
  country: z.string().default("IN"),
  state: z.string().optional(),
  timeZone: z.string().default("Asia/Kolkata"),
  currentLevel: z.string().optional(),
  classYear: z.string().optional(),
  stream: z.string().optional(),
  preparationMode: z.string().optional(),
  targetYear: z.coerce.number().int().min(2026).max(2035),
  dailyQuestionTarget: z.coerce.number().int().min(1).max(500).default(20),
  dailyStudyMinutes: z.coerce.number().int().min(5).max(1440).default(60),
});

function unauthorized(e: unknown) {
  return e instanceof UnauthorizedError;
}

export async function GET() {
  try {
    return NextResponse.json({ data: await getStore().getProfile(await currentUserId()) });
  } catch (e) {
    if (unauthorized(e)) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    const body = await req.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
    }
    const existing = await getStore().getProfile(userId);
    const profile: StudentProfile = {
      id: existing?.id ?? "demo-profile",
      userId,
      studentId: existing?.studentId ?? `PV-${Date.now().toString(36).toUpperCase()}`,
      ...parsed.data,
      targetExamId: "00000000-0000-4000-8000-000000000001",
    };
    return NextResponse.json({ data: await getStore().saveProfile(userId, profile) }, { status: 201 });
  } catch (e) {
    if (unauthorized(e)) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
