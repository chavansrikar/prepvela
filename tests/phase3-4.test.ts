import { describe, expect, it } from "vitest";
import { isOfficialSource, validateDigitizedQuestion, validatePaper, type DigitizedQuestionInput, type PaperInput } from "@/lib/pyq";
import { generatePlan } from "@/lib/planner";
import { mentorAnswer, retrieve } from "@/lib/ai/rag";
import { validateQuestion } from "@/lib/validation";

const paper: PaperInput = {
  examId: "exam_neet_ug", year: 2026, examSession: "re_examination",
  sourceUrl: "https://www.nta.gov.in/cms/uploads/paper.pdf", sourceSha256: "a".repeat(64),
  totalQuestions: 180,
};

const digitized: DigitizedQuestionInput = {
  year: 2026, examSession: "re_examination", questionNumber: 1,
  stem: "A body of mass 2 kg is acted upon by a force. Find the acceleration.",
  options: [
    { id: "a", label: "A", text: "1" }, { id: "b", label: "B", text: "2" },
    { id: "c", label: "C", text: "3" }, { id: "d", label: "D", text: "4" },
  ],
  correctOptionIds: ["b"], explanation: "Apply Newton's second law to the body after resolving the forces acting on it.",
  sourceUrl: "https://neet.nta.nic.in/paper.pdf", sourceSha256: "b".repeat(64),
  answerKeyVersion: "final", transcriptionMethod: "ocr+human_review", ocrConfidence: 0.98,
  verifier: "Dr. Sharma", licenseNote: "Official NTA source, attributed under NTA copyright policy",
};

describe("PYQ provenance", () => {
  it("accepts only official domains", () => {
    expect(isOfficialSource("https://neet.nta.nic.in/x.pdf")).toBe(true);
    expect(isOfficialSource("https://www.nta.gov.in/x.pdf")).toBe(true);
    expect(isOfficialSource("https://evil.example.com/nta.pdf")).toBe(false);
  });
  it("rejects papers without a SHA-256 or from third parties", () => {
    expect(validatePaper(paper)).toEqual([]);
    expect(validatePaper({ ...paper, sourceSha256: "bad" })).toContain("source_sha256 must be a SHA-256 hex digest");
    expect(validatePaper({ ...paper, sourceUrl: "https://coaching.in/p.pdf" })).toContain("source_url must be an official NTA/NMC domain");
  });
  it("requires human adjudication and a named verifier", () => {
    expect(validateDigitizedQuestion(digitized)).toEqual([]);
    expect(validateDigitizedQuestion({ ...digitized, transcriptionMethod: "ocr+human_review", ocrConfidence: 0.5 })).toContain("ocr_confidence must be >= 0.95 and human-adjudicated");
    expect(validateDigitizedQuestion({ ...digitized, verifier: "" })).toContain("named verifier required");
    expect(validateDigitizedQuestion({ ...digitized, answerKeyVersion: "provisional" })).toContain("provisional key must be flagged for later re-check");
    expect(validateDigitizedQuestion({ ...digitized, sourceUrl: "https://blog.in/q" })).toContain("source_url must be official");
  });
});

describe("planner", () => {
  it("puts weak topics first and respects completed chapters", () => {
    const plan = generatePlan({
      examId: "exam_neet_ug", targetDate: "2027-05-02", dailyHours: 2,
      availableDays: [0, 1, 2, 3, 4, 5, 6], weakTopics: ["laws of motion"],
      completedChapters: ["phy_u1"], revisionFrequencyDays: 7,
    }, "2026-12-10");
    expect(plan.tasks.length).toBeGreaterThan(10);
    expect(plan.tasks.some((t) => t.title.includes("Laws of Motion"))).toBe(true);
    expect(plan.tasks.some((t) => t.title.includes("Physics and Measurement"))).toBe(false);
    expect(plan.tasks.every((t) => t.date >= "2026-12-10")).toBe(true);
  });
});

describe("grounded mentor", () => {
  it("retrieves labelled context for a covered topic", () => {
    const context = retrieve("Explain friction with an example");
    expect(context.length).toBeGreaterThan(0);
    expect(context[0].citation).toMatch(/PrepVela|NMC/);
  });
  it("refuses an out-of-corpus question", async () => {
    const answer = await mentorAnswer("What is the capital of France?");
    expect(answer.refused).toBe(true);
    expect(answer.citations).toEqual([]);
  });
});

describe("AI validation", () => {
  it("marks generated questions as needing human review", () => {
    const report = validateQuestion({
      id: "gen_1", examVersionId: "v", subjectId: "phy", chapterId: "c", topicId: "t",
      type: "mcq", difficulty: "medium", stem: "A sufficiently long conceptual question about forces and motion.",
      options: [
        { id: "a", label: "A", text: "one" }, { id: "b", label: "B", text: "two" },
        { id: "c", label: "C", text: "three" }, { id: "d", label: "D", text: "four" },
      ],
      correctOptionIds: ["b"], explanation: "The reasoning follows from Newton's second law applied to the system.",
      sourceType: "ai_generated",
    });
    expect(report.readyForReview).toBe(true);
    expect(report.stages.find((s) => s.stage === "factual_correctness")?.needsHumanReview).toBe(true);
  });
});
