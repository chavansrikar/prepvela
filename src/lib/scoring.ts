import type {
  BreakdownBucket,
  ExamConfig,
  MarkingRule,
  Question,
  QuestionOutcome,
  QuestionScore,
  ResponseAnswer,
  SessionScore,
} from "./types";

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

function hasCorrectSelection(question: Question, selected: string[]): boolean {
  return selected.some((id) => question.correctOptionIds.includes(id));
}

/**
 * Score a single response. This is the ONLY place marking rules are applied.
 * It is pure and deterministic so the client and server can both call it, while
 * the server result is authoritative.
 */
export function scoreQuestion(
  question: Question,
  answer: ResponseAnswer | undefined,
  rule: MarkingRule,
): QuestionScore {
  const selected = answer?.selectedOptionIds ?? [];
  const answered = selected.length > 0;
  const isTextAnswer = question.type === "numerical" || question.type === "fill_blank";
  const allOptionsCorrect = !isTextAnswer && question.options.length > 0 && question.correctOptionIds.length === question.options.length;
  const noCorrectOption = !isTextAnswer && question.correctOptionIds.length === 0;
  const multipleCorrect = question.correctOptionIds.length > 1 && !allOptionsCorrect;

  let outcome: QuestionOutcome;
  let awarded = 0;
  let positive = 0;
  let negative = 0;

  // NTA: flawed/dropped questions give +4 to every candidate who appeared.
  if (question.dropped || noCorrectOption) {
    outcome = "dropped";
    awarded = rule.dropped;
    positive = rule.dropped;
  } else if (!answered) {
    outcome = "unanswered";
    awarded = rule.unattempted;
  } else if (allOptionsCorrect) {
    // NTA: if all options are correct, +4 to all who attempted.
    outcome = "correct";
    positive = rule.correct;
    awarded = rule.correct;
  } else {
    // NTA: if more than one option is correct, +4 to anyone who marked a correct option.
    const isCorrect = isTextAnswer
      ? selected.some((s) => s.trim().toLowerCase() === (question.answerText ?? "").trim().toLowerCase())
      : multipleCorrect
        ? hasCorrectSelection(question, selected)
        : question.type === "mcq" || question.type === "assertion_reason"
          ? sameSet(selected, question.correctOptionIds) && selected.length === 1
          : hasCorrectSelection(question, selected);
    if (isCorrect) {
      outcome = "correct";
      positive = rule.correct;
    } else {
      outcome = "incorrect";
      negative = Math.abs(rule.wrong);
    }
    awarded = positive - negative;
  }

  return {
    questionId: question.id,
    outcome,
    awarded,
    positive,
    negative,
    correctOptionIds: question.correctOptionIds,
    selectedOptionIds: selected,
    timeSpentMs: answer?.timeSpentMs ?? 0,
  };
}

function bucket(key: string, label: string): BreakdownBucket {
  return { key, label, attempted: 0, correct: 0, incorrect: 0, accuracy: 0, score: 0, maxScore: 0 };
}

function addToBucket(map: Map<string, BreakdownBucket>, key: string, label: string, q: QuestionScore, max: number) {
  const b = map.get(key) ?? bucket(key, label);
  b.maxScore += max;
  b.score += q.awarded;
  if (q.outcome !== "unanswered" && q.outcome !== "dropped") {
    b.attempted += 1;
    if (q.outcome === "correct") b.correct += 1;
    else b.incorrect += 1;
  }
  map.set(key, b);
}

function finalise(map: Map<string, BreakdownBucket>): BreakdownBucket[] {
  return [...map.values()]
    .map((b) => ({
      ...b,
      accuracy: b.attempted === 0 ? 0 : Math.round((b.correct / b.attempted) * 1000) / 10,
    }))
    .sort((a, b) => b.maxScore - a.maxScore || a.label.localeCompare(b.label));
}

/** Score a complete session. Answers are keyed by question id. */
export function scoreSession(
  questions: Question[],
  answers: ResponseAnswer[],
  config: ExamConfig,
): SessionScore {
  const answerMap = new Map(answers.map((a) => [a.questionId, a]));
  const perQuestion: QuestionScore[] = [];
  const subjects = new Map<string, BreakdownBucket>();
  const chapters = new Map<string, BreakdownBucket>();
  const topics = new Map<string, BreakdownBucket>();
  const difficulties = new Map<string, BreakdownBucket>();

  let totalScore = 0;
  let maxScore = 0;
  let positiveMarks = 0;
  let negativeMarks = 0;
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let dropped = 0;
  let timeSpentMs = 0;

  for (const q of questions) {
    const rule = config.markingScheme[q.type];
    const answer = answerMap.get(q.id);
    const scored = scoreQuestion(q, answer, rule);
    perQuestion.push(scored);
    totalScore += scored.awarded;
    maxScore += rule.correct;
    positiveMarks += scored.positive;
    negativeMarks += scored.negative;
    timeSpentMs += scored.timeSpentMs;
    if (scored.outcome === "correct") correct += 1;
    else if (scored.outcome === "incorrect") incorrect += 1;
    else if (scored.outcome === "dropped") dropped += 1;
    else unanswered += 1;

    addToBucket(subjects, q.subjectId, q.subjectName, scored, rule.correct);
    if (q.chapterId) addToBucket(chapters, q.chapterId, q.chapterName ?? "Unknown chapter", scored, rule.correct);
    if (q.topicId) addToBucket(topics, q.topicId, q.topicName ?? "Unknown topic", scored, rule.correct);
    addToBucket(difficulties, q.difficulty, q.difficulty, scored, rule.correct);
  }

  const attempted = correct + incorrect;
  return {
    totalScore,
    maxScore,
    accuracy: attempted === 0 ? 0 : Math.round((correct / attempted) * 1000) / 10,
    correct,
    incorrect,
    unanswered,
    dropped,
    positiveMarks,
    negativeMarks,
    timeSeconds: Math.round(timeSpentMs / 1000),
    perQuestion,
    bySubject: finalise(subjects),
    byChapter: finalise(chapters),
    byTopic: finalise(topics),
    byDifficulty: finalise(difficulties),
  };
}

/** Accuracy helper used by dashboards. Never counts unattempted as wrong. */
export function accuracy(correct: number, attempted: number): number {
  if (attempted <= 0) return 0;
  return Math.round((correct / attempted) * 1000) / 10;
}
