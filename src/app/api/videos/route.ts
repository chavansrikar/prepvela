import { NextRequest, NextResponse } from "next/server";
import { videoSuggestions, examplesForUnit, unitInfo, OFFICIAL_VIDEO_RESOURCES } from "@/lib/videos";

export async function GET(req: NextRequest) {
  const unitId = req.nextUrl.searchParams.get("unit") ?? "";
  const unit = unitInfo(unitId);
  if (!unit) return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
  return NextResponse.json({
    data: {
      unitId, unitName: unit.name, subjectName: unit.subjectName,
      suggestions: videoSuggestions(unit.name, unit.subjectName),
      examples: examplesForUnit(unitId),
      official: OFFICIAL_VIDEO_RESOURCES,
    },
  });
}
