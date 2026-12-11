import { describe, expect, it } from "vitest";
import { PRACTICE_BANK } from "@/lib/seed/practice-bank";
import { SYLLABUS_UNITS } from "@/lib/seed/exams";
import { validateQuestion } from "@/lib/validation";

describe("expanded practice bank", () => {
  it("covers all four NEET subjects", () => {
    expect(new Set(PRACTICE_BANK.map((q) => q.subjectId))).toEqual(new Set(["phy", "chem", "bot", "zoo"]));
  });
  it("maps every question to a real notified syllabus unit", () => {
    const unitIds = new Set(SYLLABUS_UNITS.map((u) => u.id));
    expect(PRACTICE_BANK.every((q) => q.chapterId && unitIds.has(q.chapterId))).toBe(true);
  });
  it("never labels practice content as an official PYQ", () => {
    expect(PRACTICE_BANK.every((q) => q.sourceType === "expert_authored" && q.sourceLabel?.includes("not a PYQ"))).toBe(true);
  });
  it("all bank questions pass deterministic validation", () => {
    const stems = PRACTICE_BANK.map((q) => q.stem);
    const failures = PRACTICE_BANK.map((q, i) => ({
      id: q.id, report: validateQuestion(q, stems.filter((_, j) => j !== i)),
    })).filter((x) => !x.report.readyForReview);
    expect(failures.map((f) => f.id)).toEqual([]);
  });
});
