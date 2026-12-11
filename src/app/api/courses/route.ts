import { NextResponse } from "next/server";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { SYLLABUS_UNITS } from "@/lib/seed/exams";

export async function GET() {
  try {
    const userId = await currentUserId();
    const progress = await getStore().getLessonProgress(userId);
    const completed = new Set(progress.filter((p) => p.completed).map((p) => String(p.unitId)));
    const subjects = [...new Map(SYLLABUS_UNITS.map((u) => [u.subjectId, u.subjectName])).entries()].map(([id, name]) => ({
      id, name,
      units: SYLLABUS_UNITS.filter((u) => u.subjectId === id).map((u) => ({
        id: u.id, name: u.name, order: u.order, completed: completed.has(u.id),
      })),
    }));
    return NextResponse.json({
      data: {
        course: {
          id: "neet_ug_foundation", name: "NEET UG — Complete Foundation",
          exam: "NEET UG", version: "2026 notified syllabus",
          sourceUrl: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf",
          subjects,
        },
        completed: completed.size,
        total: SYLLABUS_UNITS.length,
      },
    });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
