import { describe, expect, it } from "vitest";
import { PRACTICE_BANK } from "@/lib/seed/practice-bank";
import { EXPANDED_BANK } from "@/lib/seed/expanded-bank";
import { SAMPLE_QUESTIONS, SYLLABUS_UNITS } from "@/lib/seed/exams";
import { VARIED_BANK } from "@/lib/seed/varied-bank";
import { validateQuestion } from "@/lib/validation";

const all = [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK];

describe("expanded practice bank", () => {
  it("provides at least 150 labelled questions", () => {
    expect(all.length).toBeGreaterThanOrEqual(150);
  });
  it("covers all four NEET subjects", () => {
    expect(new Set(all.map((q) => q.subjectId))).toEqual(new Set(["phy", "chem", "bot", "zoo"]));
  });
  it("covers every notified syllabus unit", () => {
    const unitIds = new Set(SYLLABUS_UNITS.map((u) => u.id));
    const covered = new Set(all.map((q) => q.chapterId).filter(Boolean));
    expect([...unitIds].filter((id) => !covered.has(id))).toEqual([]);
  });
  it("never labels practice content as an official PYQ", () => {
    expect(all.every((q) => q.sourceType === "expert_authored" && q.sourceLabel?.includes("not a PYQ"))).toBe(true);
  });
  it("all questions pass deterministic validation", () => {
    const stems = all.map((q) => q.stem);
    const failures = all.map((q, i) => ({
      id: q.id, report: validateQuestion(q, stems.filter((_, j) => j !== i)),
    })).filter((x) => !x.report.readyForReview);
    expect(failures.map((f) => f.id)).toEqual([]);
  });
  it("includes all required question formats", () => {
    const types = new Set(all.map((q) => q.type));
    for (const t of ["mcq", "numerical", "assertion_reason", "statement", "match_following", "fill_blank"]) {
      expect(types.has(t as never)).toBe(true);
    }
  });
  it("has no duplicate stems", () => {
    expect(new Set(stemsFor()).size).toBe(all.length);
  });
});

function stemsFor() { return all.map((q) => q.stem.trim().toLowerCase()); }
