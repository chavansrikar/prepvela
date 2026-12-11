import {
  boolean, date, integer, jsonb, numeric, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

/** Production schema for Neon Postgres. Subset of docs/05 used by the running app. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name"),
  preferredLanguage: text("preferred_language").notNull().default("en"),
  country: text("country").notNull().default("IN"),
  state: text("state"),
  timeZone: text("time_zone").notNull().default("Asia/Kolkata"),
  role: text("role").notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const studentProfiles = pgTable("student_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  studentId: text("student_id").notNull().unique(),
  currentLevel: text("current_level"),
  classYear: text("class_year"),
  stream: text("stream"),
  preparationMode: text("preparation_mode"),
  targetExamId: text("target_exam_id").notNull(),
  targetYear: integer("target_year").notNull(),
  dailyQuestionTarget: integer("daily_question_target").notNull().default(20),
  dailyStudyMinutes: integer("daily_study_minutes").notNull().default(60),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  examId: text("exam_id").notNull(),
  examVersionId: text("exam_version_id").notNull(),
  subjectId: text("subject_id").notNull(),
  subjectName: text("subject_name").notNull(),
  chapterId: text("chapter_id"),
  chapterName: text("chapter_name"),
  topicId: text("topic_id"),
  topicName: text("topic_name"),
  questionType: text("question_type").notNull().default("mcq"),
  difficulty: text("difficulty").notNull(),
  stem: text("stem").notNull(),
  options: jsonb("options").notNull().default([]),
  correctOptionIds: jsonb("correct_option_ids").notNull().default([]),
  answerText: text("answer_text"),
  explanation: text("explanation").notNull().default(""),
  sourceType: text("source_type").notNull().default("expert_authored"),
  verificationStatus: text("verification_status").notNull().default("source_linked"),
  sourceLabel: text("source_label"),
  sourceUrl: text("source_url"),
  sourceSha256: text("source_sha256"),
  answerKeyVersion: text("answer_key_version"),
  examSession: text("exam_session"),
  questionNumber: integer("question_number"),
  setCode: text("set_code"),
  shift: text("shift"),
  language: text("language"),
  ocrConfidence: numeric("ocr_confidence"),
  transcriptionMethod: text("transcription_method"),
  verifiedBy: uuid("verified_by").references(() => users.id),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  disputeFlag: boolean("dispute_flag").notNull().default(false),
  ambiguityNote: text("ambiguity_note"),
  licenseNote: text("license_note"),
  year: integer("year"),
  dropped: boolean("dropped").notNull().default(false),
  visibility: text("visibility").notNull().default("published"),
}, (t) => [uniqueIndex("questions_exam_stem_idx").on(t.examId, t.stem)]);

export const examSessions = pgTable("exam_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  testId: text("test_id").notNull(),
  examId: text("exam_id").notNull(),
  status: text("status").notNull().default("active"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  syncVersion: integer("sync_version").notNull().default(0),
  questionIds: jsonb("question_ids").notNull().default([]),
  localState: jsonb("local_state").notNull().default({}),
  idempotencyKey: text("idempotency_key"),
});

export const studentResponses = pgTable("student_responses", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => examSessions.id, { onDelete: "cascade" }),
  questionId: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  selectedAnswer: jsonb("selected_answer").notNull().default([]),
  timeSpentMs: integer("time_spent_ms").notNull().default(0),
  visited: boolean("visited").notNull().default(false),
  markedForReview: boolean("marked_for_review").notNull().default(false),
  syncVersion: integer("sync_version").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("student_responses_session_question_idx").on(t.sessionId, t.questionId)]);

export const examResults = pgTable("exam_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().unique().references(() => examSessions.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id").notNull(),
  totalScore: numeric("total_score").notNull(),
  maxScore: numeric("max_score").notNull(),
  accuracy: numeric("accuracy").notNull(),
  correct: integer("correct").notNull(),
  incorrect: integer("incorrect").notNull(),
  unanswered: integer("unanswered").notNull(),
  positiveMarks: numeric("positive_marks").notNull(),
  negativeMarks: numeric("negative_marks").notNull(),
  timeSeconds: integer("time_seconds").notNull(),
  breakdown: jsonb("breakdown").notNull().default({}),
  calculationVersion: text("calculation_version").notNull().default("v1"),
  calculatedAt: timestamp("calculated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const questionAttempts = pgTable("question_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id").notNull(),
  questionId: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  selected: jsonb("selected").notNull().default([]),
  correct: boolean("correct").notNull(),
  timeSpentMs: integer("time_spent_ms").notNull().default(0),
  source: text("source").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  subjectId: text("subject_id"),
  subjectName: text("subject_name"),
  chapterName: text("chapter_name"),
  topicName: text("topic_name"),
  difficulty: text("difficulty"),
});

export const dailyActivity = pgTable("daily_activity", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id").notNull(),
  activityDate: date("activity_date").notNull(),
  questionsSolved: integer("questions_solved").notNull().default(0),
  studySeconds: integer("study_seconds").notNull().default(0),
  testsCompleted: integer("tests_completed").notNull().default(0),
  meaningfulActivity: boolean("meaningful_activity").notNull().default(false),
}, (t) => [uniqueIndex("daily_activity_user_exam_date_idx").on(t.userId, t.examId, t.activityDate)]);

export const previousYearPapers = pgTable("previous_year_papers", {
  id: uuid("id").primaryKey().defaultRandom(),
  examId: text("exam_id").notNull(),
  year: integer("year").notNull(),
  examSession: text("exam_session").notNull().default("main"),
  paperCode: text("paper_code"),
  sourceUrl: text("source_url").notNull(),
  sourceSha256: text("source_sha256").notNull(),
  subjectId: text("subject_id"),
  totalQuestions: integer("total_questions").notNull().default(180),
  status: text("status").notNull().default("unverified"),
  submittedBy: uuid("submitted_by").references(() => users.id),
  verifiedBy: uuid("verified_by").references(() => users.id),
  retrievedAt: timestamp("retrieved_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const answerKeys = pgTable("answer_keys", {
  id: uuid("id").primaryKey().defaultRandom(),
  paperId: uuid("paper_id").notNull().references(() => previousYearPapers.id, { onDelete: "cascade" }),
  questionNumber: integer("question_number").notNull(),
  answer: text("answer").notNull(),
  keyStage: text("key_stage").notNull().default("provisional"),
  sourceUrl: text("source_url").notNull(),
  disputeFlag: boolean("dispute_flag").notNull().default(false),
  ambiguityNote: text("ambiguity_note"),
});

export const contentApprovals = pgTable("content_approval", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentType: text("content_type").notNull(),
  contentId: uuid("content_id").notNull(),
  submittedBy: uuid("submitted_by").references(() => users.id),
  status: text("status").notNull().default("pending"),
  reviewerId: uuid("reviewer_id").references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const lessonProgress = pgTable("lesson_progress", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  unitId: text("unit_id").notNull(),
  completed: boolean("completed").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("lesson_progress_user_unit_idx").on(t.userId, t.unitId)]);

export const aiGenerations = pgTable("ai_generations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id").notNull(),
  request: jsonb("request").notNull(),
  result: jsonb("result").notNull().default({}),
  status: text("status").notNull().default("completed"),
  model: text("model"),
  mode: text("mode"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiValidations = pgTable("ai_validations", {
  id: uuid("id").primaryKey().defaultRandom(),
  generationId: uuid("generation_id").notNull().references(() => aiGenerations.id, { onDelete: "cascade" }),
  questionKey: text("question_key").notNull(),
  stage: text("stage").notNull(),
  result: text("result").notNull(),
  details: jsonb("details").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const studyPlans = pgTable("study_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id").notNull(),
  config: jsonb("config").notNull(),
  tasks: jsonb("tasks").notNull().default([]),
  status: text("status").notNull().default("active"),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiConversations = pgTable("ai_conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  examId: text("exam_id"),
  title: text("title"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  contextRefs: jsonb("context_refs").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  changes: jsonb("changes").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
