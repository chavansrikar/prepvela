/**
 * Run after migrations to load clearly-labelled expert sample questions:
 *   DATABASE_URL=... node --experimental-strip-types scripts/seed.ts
 * This does NOT load any previous-year questions. PYQs enter only via the
 * owner-approved verification workflow (docs/13).
 */
import { neon } from "@neondatabase/serverless";
import { SAMPLE_QUESTIONS } from "../src/lib/seed/exams.ts";
import { PRACTICE_BANK } from "../src/lib/seed/practice-bank.ts";
import { EXPANDED_BANK } from "../src/lib/seed/expanded-bank.ts";
import { VARIED_BANK } from "../src/lib/seed/varied-bank.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const sql = neon(url);

let inserted = 0;
for (const q of [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK]) {
  const rows = await sql`
    insert into questions (
      exam_id, exam_version_id, subject_id, subject_name, chapter_id, chapter_name,
      topic_id, topic_name, question_type, difficulty, stem, options,
      correct_option_ids, answer_text, explanation, source_type,
      verification_status, source_label, year, dropped, visibility
    ) values (
      ${q.examId}, ${q.examVersionId}, ${q.subjectId}, ${q.subjectName},
      ${q.chapterId ?? null}, ${q.chapterName ?? null}, ${q.topicId ?? null}, ${q.topicName ?? null},
      ${q.type}, ${q.difficulty}, ${q.stem}, ${JSON.stringify(q.options)}::jsonb,
      ${JSON.stringify(q.correctOptionIds)}::jsonb, ${q.answerText ?? null}, ${q.explanation},
      ${q.sourceType}, ${q.verificationStatus}, ${q.sourceLabel ?? null}, ${q.year ?? null},
      ${q.dropped ?? false}, 'published'
    ) on conflict (exam_id, stem) do nothing
  `;
  inserted += rows.length;
}
console.log(`Seed complete. Inserted ${inserted} sample questions.`);
