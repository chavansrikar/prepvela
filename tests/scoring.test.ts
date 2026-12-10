import { describe, expect, it } from "vitest";
import { accuracy, scoreQuestion, scoreSession } from "@/lib/scoring";
import { ACTIVE_EXAM_CONFIG, SAMPLE_QUESTIONS } from "@/lib/seed/exams";
import type { Question, ResponseAnswer } from "@/lib/types";

const rule = ACTIVE_EXAM_CONFIG.markingScheme.mcq;
const q = SAMPLE_QUESTIONS[0]; // correct option "c"

const answer = (selectedOptionIds: string[], timeSpentMs = 1000, questionId = q.id): ResponseAnswer => ({
  questionId, selectedOptionIds, timeSpentMs, visited: true, markedForReview: false,
});

describe("marking scheme", () => {
  it("awards +4 for a correct answer", () => {
    expect(scoreQuestion(q, answer(["c"]), rule)).toMatchObject({ outcome: "correct", awarded: 4, positive: 4, negative: 0 });
  });
  it("awards -1 for a wrong answer", () => {
    expect(scoreQuestion(q, answer(["a"]), rule)).toMatchObject({ outcome: "incorrect", awarded: -1, negative: 1 });
  });
  it("awards 0 for an unanswered question", () => {
    expect(scoreQuestion(q, undefined, rule)).toMatchObject({ outcome: "unanswered", awarded: 0 });
  });
  it("awards +4 to everyone for a dropped question, even unanswered", () => {
    expect(scoreQuestion({ ...q, dropped: true }, undefined, rule)).toMatchObject({ outcome: "dropped", awarded: 4 });
  });
  it("awards +4 to attempts (and 0 to blanks) when every option is correct", () => {
    const allCorrect: Question = { ...q, correctOptionIds: ["a", "b", "c", "d"] };
    expect(scoreQuestion(allCorrect, answer(["a"]), rule).awarded).toBe(4);
    expect(scoreQuestion(allCorrect, undefined, rule).awarded).toBe(0);
  });
  it("awards +4 for any correct option when multiple options are correct", () => {
    const multi: Question = { ...q, correctOptionIds: ["a", "c"] };
    expect(scoreQuestion(multi, answer(["a"]), rule)).toMatchObject({ outcome: "correct", awarded: 4 });
    expect(scoreQuestion(multi, answer(["b"]), rule)).toMatchObject({ outcome: "incorrect", awarded: -1 });
  });
});

describe("text answers", () => {
  const numerical = SAMPLE_QUESTIONS.find((item) => item.type === "numerical")!;
  it("scores a numerical answer against answerText, not as a dropped question", () => {
    expect(scoreQuestion(numerical, answer(["10"], 1000, numerical.id), rule)).toMatchObject({ outcome: "correct", awarded: 4 });
    expect(scoreQuestion(numerical, answer(["9"], 1000, numerical.id), rule)).toMatchObject({ outcome: "incorrect", awarded: -1 });
    expect(scoreQuestion(numerical, undefined, rule)).toMatchObject({ outcome: "unanswered", awarded: 0 });
  });
});

describe("session scoring", () => {
  const all = SAMPLE_QUESTIONS.filter((item) => item.type === "mcq");
  const answers = all.map((item) => answer(item.correctOptionIds, 2000, item.id));
  const result = scoreSession(all, answers, ACTIVE_EXAM_CONFIG);

  it("computes totals from the marking scheme", () => {
    expect(result.totalScore).toBe(all.length * 4);
    expect(result.maxScore).toBe(all.length * 4);
    expect(result.correct).toBe(all.length);
    expect(result.incorrect).toBe(0);
    expect(result.accuracy).toBe(100);
  });
  it("produces subject, chapter, topic and difficulty breakdowns", () => {
    expect(result.bySubject.length).toBeGreaterThan(1);
    expect(result.byChapter.length).toBeGreaterThan(1);
    expect(result.byTopic.length).toBeGreaterThan(1);
    expect(result.byDifficulty.length).toBeGreaterThan(1);
  });
  it("does not count unanswered as wrong", () => {
    const partial = scoreSession(all, [], ACTIVE_EXAM_CONFIG);
    expect(partial.incorrect).toBe(0);
    expect(partial.unanswered).toBe(all.length);
    expect(partial.accuracy).toBe(0);
  });
});

describe("accuracy", () => {
  it("guards division by zero", () => expect(accuracy(0, 0)).toBe(0));
  it("rounds to one decimal", () => expect(accuracy(1, 3)).toBe(33.3));
});
