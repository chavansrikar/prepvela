/** Shared domain types. No framework imports so these can be used in tests, API routes and UI. */

export type ExamStatus = "draft" | "pending_approval" | "active" | "retired";
export type QuestionType =
  | "mcq"
  | "numerical"
  | "assertion_reason"
  | "statement"
  | "match_following"
  | "fill_blank";
export type Difficulty = "easy" | "medium" | "hard";
export type SourceType = "official_pyq" | "expert_authored" | "ai_generated";
export type VerificationStatus =
  | "unverified" | "digitized" | "key_checked" | "source_linked" | "expert_reviewed" | "owner_approved";
export type AttemptSource =
  | "topic_practice"
  | "chapter_practice"
  | "pyq"
  | "full_mock"
  | "sectional_mock"
  | "ai_quiz"
  | "custom"
  | "daily_challenge";

export interface MarkingRule {
  correct: number;
  wrong: number;
  unattempted: number;
  /** Marks awarded when a question is dropped/bonused (e.g. +4 to all appeared). */
  dropped: number;
}

export interface ExamSectionConfig {
  key: string;
  name: string;
  questionCount: number;
}

export interface ExamConfig {
  examId: string;
  versionId: string;
  examCode: string;
  versionLabel: string;
  name: string;
  category: string;
  country: string;
  status: ExamStatus;
  mode: "omr" | "cbt";
  durationMinutes: number;
  totalQuestions: number;
  /** Some exam statements distinguish questions offered from questions to answer. */
  questionsToAttempt?: number;
  sections: ExamSectionConfig[];
  languages: string[];
  markingScheme: Record<QuestionType, MarkingRule>;
  /** Human-readable provenance of the pattern claim. Shown in the UI. */
  patternSource: string;
  patternSourceUrl?: string;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface Question {
  id: string;
  examId: string;
  examVersionId: string;
  subjectId: string;
  subjectName: string;
  chapterId?: string;
  chapterName?: string;
  topicId?: string;
  topicName?: string;
  type: QuestionType;
  difficulty: Difficulty;
  stem: string;
  options: QuestionOption[];
  /** For MCQ and statement questions. Empty for numerical/fill where answerText is used. */
  correctOptionIds: string[];
  answerText?: string;
  explanation: string;
  sourceType: SourceType;
  verificationStatus: VerificationStatus;
  sourceUrl?: string;
  sourceLabel?: string;
  year?: number;
  paperCode?: string;
  questionNumber?: number;
  dropped?: boolean;
  supersedesId?: string;
}

export interface ResponseAnswer {
  questionId: string;
  selectedOptionIds: string[];
  timeSpentMs: number;
  visited: boolean;
  markedForReview: boolean;
}

export type QuestionOutcome = "correct" | "incorrect" | "unanswered" | "dropped";

export interface QuestionScore {
  questionId: string;
  outcome: QuestionOutcome;
  awarded: number;
  positive: number;
  negative: number;
  correctOptionIds: string[];
  selectedOptionIds: string[];
  timeSpentMs: number;
}

export interface BreakdownBucket {
  key: string;
  label: string;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  score: number;
  maxScore: number;
}

export interface SessionScore {
  totalScore: number;
  maxScore: number;
  accuracy: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  dropped: number;
  positiveMarks: number;
  negativeMarks: number;
  timeSeconds: number;
  perQuestion: QuestionScore[];
  bySubject: BreakdownBucket[];
  byChapter: BreakdownBucket[];
  byTopic: BreakdownBucket[];
  byDifficulty: BreakdownBucket[];
}

export interface DailyActivity {
  activityDate: string;
  questionsSolved: number;
  studySeconds: number;
  testsCompleted: number;
  meaningfulActivity: boolean;
}

export interface StreakResult {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActiveDate?: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentId: string;
  fullName: string;
  email: string;
  preferredLanguage: string;
  country: string;
  state?: string;
  timeZone: string;
  currentLevel?: string;
  classYear?: string;
  stream?: string;
  school?: string;
  preparationMode?: string;
  preparationStartDate?: string;
  dailyQuestionTarget: number;
  dailyStudyMinutes: number;
  targetExamId: string;
  targetYear: number;
}

export interface ExamProfile {
  examId: string;
  examVersionId: string;
  targetYear: number;
  targetScore?: number;
  targetDate?: string;
  level?: string;
}
