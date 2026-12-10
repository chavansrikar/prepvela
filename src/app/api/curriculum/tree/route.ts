import { NextResponse } from "next/server";
import { SYLLABUS_UNITS } from "@/lib/seed/exams";

export async function GET() {
  const subjects = [...new Map(SYLLABUS_UNITS.map((u) => [u.subjectId, { id: u.subjectId, name: u.subjectName }])).values()];
  return NextResponse.json({
    data: {
      version: "2026 — NMC/UGMEB notified",
      sourceUrl: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf",
      subjects: subjects.map((s) => ({
        ...s,
        units: SYLLABUS_UNITS.filter((u) => u.subjectId === s.id).map((u) => ({ id: u.id, name: u.name, order: u.order })),
      })),
    },
  });
}
