import type { Difficulty, Question, QuestionType, SourceType } from "./types";

export type ValidationStage =
  | "schema"
  | "syllabus_relevance"
  | "factual_correctness"
  | "answer_correctness"
  | "option_validation"
  | "ambiguity_detection"
  | "duplicate_detection"
  | "difficulty_validation"
  | "explanation_verification";

export interface StageResult {
  stage: ValidationStage;
  passed: boolean;
  issues: string[];
  /** Deterministic checks can auto-pass; factual/ambiguity checks still need expert review. */
  needsHumanReview: boolean;
}

export interface ValidationReport {
  questionId: string;
  passed: boolean;
  readyForReview: boolean;
  stages: StageResult[];
}

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const TYPES: QuestionType[] = [
  "mcq",
  "numerical",
  "assertion_reason",
  "statement",
  "match_following",
  "fill_blank",
];
const AMBIGUOUS_PATTERNS = [
  /\ball\s+of\s+the\s+above\b/i,
  /\bnone\s+of\s+the\s+above\b/i,
  /\bboth\s+a\s+and\s+b\b/i,
  /\bdepends\s+on\b/i,
  /\bcan\s+be\s+more\s+than\s+one\b/i,
];

export function normaliseStem(stem: string): string {
  return stem
    .toLowerCase()
    .replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Deterministic pre-publication checks. Factual correctness is never claimed by code. */
export function validateQuestion(
  question: Partial<Question>,
  knownStems: string[] = [],
): ValidationReport {
  const stages: StageResult[] = [];
  const add = (stage: ValidationStage, issues: string[], needsHumanReview = false) =>
    stages.push({ stage, passed: issues.length === 0, issues, needsHumanReview });

  // 1. Schema
  const schemaIssues: string[] = [];
  if (!question.id) schemaIssues.push("Missing question id");
  if (!question.stem || question.stem.trim().length < 10) schemaIssues.push("Stem too short");
  if (!question.type || !TYPES.includes(question.type)) schemaIssues.push("Invalid question type");
  if (!question.examVersionId) schemaIssues.push("Missing exam version");
  add("schema", schemaIssues);

  // 2. Syllabus relevance (structural link; topic relevance is human-checked)
  const syllabusIssues: string[] = [];
  if (!question.subjectId) syllabusIssues.push("No subject mapped");
  if (!question.chapterId) syllabusIssues.push("No chapter mapped");
  if (!question.topicId) syllabusIssues.push("No topic mapped");
  add("syllabus_relevance", syllabusIssues, true);

  // 3. Factual correctness — cannot be established deterministically
  add("factual_correctness", [], true);

  // 4. Answer correctness
  const answerIssues: string[] = [];
  const needsOptions = question.type !== "numerical" && question.type !== "fill_blank";
  if (needsOptions) {
    if (!question.correctOptionIds || question.correctOptionIds.length === 0)
      answerIssues.push("No correct option marked");
    if (question.correctOptionIds?.some((id) => !question.options?.some((o) => o.id === id)))
      answerIssues.push("Correct option id not present in options");
    if (question.type === "mcq" && (question.correctOptionIds?.length ?? 0) > 1)
      answerIssues.push("Single-correct MCQ has multiple correct options");
  } else if (!question.answerText || question.answerText.trim().length === 0) {
    answerIssues.push("Numerical/fill question has no answer text");
  }
  add("answer_correctness", answerIssues, true);

  // 5. Option validation
  const optionIssues: string[] = [];
  if (needsOptions) {
    const labels = question.options?.map((o) => o.label) ?? [];
    if (labels.length < 4) optionIssues.push("Fewer than four options");
    if (new Set(labels).size !== labels.length) optionIssues.push("Duplicate option labels");
    const texts = question.options?.map((o) => o.text.trim().toLowerCase()) ?? [];
    if (new Set(texts).size !== texts.length) optionIssues.push("Duplicate option text");
    if (question.options?.some((o) => !o.text.trim())) optionIssues.push("Empty option text");
  }
  add("option_validation", optionIssues);

  // 6. Ambiguity detection
  const ambiguityIssues: string[] = [];
  if (question.stem && AMBIGUOUS_PATTERNS.some((p) => p.test(question.stem!)))
    ambiguityIssues.push("Stem contains an ambiguous cue phrase");
  add("ambiguity_detection", ambiguityIssues, true);

  // 7. Duplicate detection
  const stem = question.stem ? normaliseStem(question.stem) : "";
  const duplicateIssues = stem && knownStems.some((s) => normaliseStem(s) === stem) ? ["Duplicate stem"] : [];
  add("duplicate_detection", duplicateIssues);

  // 8. Difficulty validation
  const difficultyIssues =
    question.difficulty && DIFFICULTIES.includes(question.difficulty) ? [] : ["Invalid difficulty"];
  add("difficulty_validation", difficultyIssues);

  // 9. Explanation verification
  const explanationIssues: string[] = [];
  if (!question.explanation || question.explanation.trim().length < 40)
    explanationIssues.push("Explanation too short");
  if (/answer is \(?[a-d]\)?/i.test(question.explanation ?? ""))
    explanationIssues.push("Explanation leaks option letter instead of reasoning");
  add("explanation_verification", explanationIssues, true);

  const hardFail = stages.some((s) => !s.needsHumanReview && !s.passed);
  return {
    questionId: question.id ?? "unknown",
    passed: !hardFail && stages.every((s) => s.passed),
    readyForReview: !hardFail,
    stages,
  };
}

/** Generated questions are never published automatically. */
export function canPublish(sourceType: SourceType | undefined, report: ValidationReport, ownerApproved: boolean) {
  return sourceType !== "ai_generated" ? report.passed : report.passed && ownerApproved;
}
