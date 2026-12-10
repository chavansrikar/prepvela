/**
 * Provenance rules for previous-year question ingestion.
 * No question is accepted from memory, screenshots, third-party compilations or
 * an AI reconstruction. OCR must be human-adjudicated. Official sources only.
 */
export const OFFICIAL_DOMAINS = [
  "nta.gov.in", "neet.nta.nic.in", "cdnbbsr.s3waas.gov.in", "nmc.org.in",
];

export function isOfficialSource(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch { return false; }
}

export interface PaperInput {
  examId: string;
  year: number;
  examSession: string;
  paperCode?: string;
  sourceUrl: string;
  sourceSha256: string;
  subjectId?: string;
  totalQuestions: number;
}

export interface DigitizedQuestionInput {
  year: number;
  examSession: string;
  setCode?: string;
  shift?: string;
  language?: string;
  questionNumber: number;
  stem: string;
  options: Array<{ id: string; label: string; text: string }>;
  correctOptionIds: string[];
  explanation: string;
  sourceUrl: string;
  sourceSha256: string;
  answerKeyVersion: "provisional" | "final" | "none_available";
  transcriptionMethod: "ocr+human_review" | "manual_double_entry";
  ocrConfidence?: number;
  verifier: string;
  disputeFlag?: boolean;
  ambiguityNote?: string;
  licenseNote: string;
}

export function validatePaper(input: PaperInput): string[] {
  const issues: string[] = [];
  if (!isOfficialSource(input.sourceUrl)) issues.push("source_url must be an official NTA/NMC domain");
  if (!/^[a-f0-9]{64}$/i.test(input.sourceSha256)) issues.push("source_sha256 must be a SHA-256 hex digest");
  if (input.year < 2013 || input.year > new Date().getFullYear()) issues.push("implausible year");
  if (!["main", "re_examination", "phase_1", "phase_2"].includes(input.examSession)) issues.push("invalid exam_session");
  if (input.totalQuestions < 1 || input.totalQuestions > 200) issues.push("implausible question count");
  return issues;
}

export function validateDigitizedQuestion(q: DigitizedQuestionInput): string[] {
  const issues: string[] = [];
  if (!isOfficialSource(q.sourceUrl)) issues.push("source_url must be official");
  if (!/^[a-f0-9]{64}$/i.test(q.sourceSha256)) issues.push("source_sha256 must be SHA-256 hex");
  if (!["ocr+human_review", "manual_double_entry"].includes(q.transcriptionMethod)) issues.push("transcription_method must include human double-entry/review");
  if (q.transcriptionMethod === "ocr+human_review" && (q.ocrConfidence ?? 0) < 0.95) issues.push("ocr_confidence must be >= 0.95 and human-adjudicated");
  if (!q.verifier || q.verifier.trim().length < 2) issues.push("named verifier required");
  if (q.stem.trim().length < 10) issues.push("stem too short");
  if (q.options.length < 4) issues.push("fewer than four options");
  if (new Set(q.options.map((o) => o.label)).size !== q.options.length) issues.push("duplicate option labels");
  if (q.correctOptionIds.length < 1 || q.correctOptionIds.some((id) => !q.options.some((o) => o.id === id))) issues.push("answer not traceable to an option");
  if (q.answerKeyVersion === "none_available") issues.push("question cannot be published without an answer key");
  if (q.answerKeyVersion === "provisional" && !q.disputeFlag) issues.push("provisional key must be flagged for later re-check");
  if (!q.licenseNote || q.licenseNote.trim().length < 5) issues.push("license/attribution note required");
  return issues;
}

export const VERIFICATION_LADDER = ["unverified", "digitized", "key_checked", "expert_reviewed", "published"] as const;
