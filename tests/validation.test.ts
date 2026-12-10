import { describe, expect, it } from "vitest";
import { canPublish, normaliseStem, validateQuestion } from "@/lib/validation";
import { SAMPLE_QUESTIONS } from "@/lib/seed/exams";

const valid = SAMPLE_QUESTIONS[0];

describe("question validation pipeline", () => {
  it("passes a well-formed expert question", () => {
    const report = validateQuestion(valid, SAMPLE_QUESTIONS.slice(1).map((q) => q.stem));
    expect(report.passed).toBe(true);
    expect(report.stages).toHaveLength(9);
  });
  it("fails structural option and answer checks", () => {
    const report = validateQuestion({ ...valid, options: valid.options.slice(0, 2), correctOptionIds: [] });
    expect(report.passed).toBe(false);
    expect(report.stages.find((s) => s.stage === "option_validation")?.passed).toBe(false);
    expect(report.stages.find((s) => s.stage === "answer_correctness")?.passed).toBe(false);
  });
  it("detects duplicate stems", () => {
    const report = validateQuestion(valid, [valid.stem]);
    expect(report.stages.find((s) => s.stage === "duplicate_detection")?.passed).toBe(false);
  });
  it("normalises stems for duplicate comparison", () => {
    expect(normaliseStem("A  Block  of mass 2kg!")).toBe(normaliseStem("a block of mass 2 kg"));
  });
  it("marks factual correctness as requiring human review", () => {
    const report = validateQuestion(valid);
    expect(report.stages.find((s) => s.stage === "factual_correctness")?.needsHumanReview).toBe(true);
  });
  it("never auto-publishes AI-generated questions", () => {
    const report = validateQuestion(valid);
    expect(canPublish("ai_generated", report, false)).toBe(false);
    expect(canPublish("ai_generated", report, true)).toBe(true);
  });
});
