import { SAMPLE_QUESTIONS, SYLLABUS_UNITS } from "@/lib/seed/exams";
import { PRACTICE_BANK } from "@/lib/seed/practice-bank";
import { EXPANDED_BANK } from "@/lib/seed/expanded-bank";
import { VARIED_BANK } from "@/lib/seed/varied-bank";
import { complete, aiConfigured } from "./provider";

const STOPWORDS = new Set(["the", "a", "an", "and", "or", "of", "to", "in", "for", "is", "are", "was", "were", "what", "which", "how", "why", "my", "i", "do", "does", "can", "should", "about", "with", "on"]);

function tokens(text: string) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

export interface ContextItem {
  citation: string;
  text: string;
  score: number;
}

/** Retrieval over verified, labelled content only — no unverified web content. */
export function retrieve(query: string, limit = 5): ContextItem[] {
  const qTokens = new Set(tokens(query));
  const items: ContextItem[] = [];
  for (const q of [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK]) {
    const hay = tokens(`${q.stem} ${q.chapterName ?? ""} ${q.topicName ?? ""} ${q.subjectName}`);
    const score = [...qTokens].filter((t) => hay.includes(t)).length;
    if (score > 0) items.push({
      citation: `PrepVela expert sample · ${q.subjectName} / ${q.chapterName ?? "unknown"} / ${q.id}`,
      text: `${q.stem} Explanation: ${q.explanation}`,
      score,
    });
  }
  for (const u of SYLLABUS_UNITS) {
    const hay = tokens(`${u.name} ${u.subjectName}`);
    const score = [...qTokens].filter((t) => hay.includes(t)).length;
    if (score > 0) items.push({
      citation: `NMC/NTA 2026 notified syllabus · ${u.subjectName} / unit ${u.order}`,
      text: `Unit ${u.order}: ${u.name}`,
      score,
    });
  }
  return items.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface MentorAnswer {
  answer: string;
  citations: string[];
  mode: "provider" | "retrieval_only";
  refused: boolean;
}

export async function mentorAnswer(query: string, weakTopics: string[] = []): Promise<MentorAnswer> {
  const context = retrieve(`${query} ${weakTopics.join(" ")}`);
  if (context.length === 0) {
    return {
      answer: "I could not find a verified source for that question in your syllabus and question bank, so I won't guess. Try asking about a specific chapter or topic from your course.",
      citations: [], mode: aiConfigured() ? "provider" : "retrieval_only", refused: true,
    };
  }
  const contextText = context.map((c, i) => `[${i + 1}] ${c.citation}\n${c.text}`).join("\n\n");
  if (!aiConfigured()) {
    return {
      answer: `Retrieved verified material (AI provider is not configured, so this is a citation-only answer):\n\n${contextText}\n\nOpen the cited question in practice to work through it step by step.`,
      citations: context.map((c) => c.citation), mode: "retrieval_only", refused: false,
    };
  }
  const result = await complete([
    { role: "system", content: "You are a tutor for exam preparation. Answer ONLY from the numbered context. Cite sources as [1], [2]. If the context does not contain the answer, say so and refuse. Never use personal data or invent citations." },
    { role: "user", content: `Question: ${query}\n\nVerified context:\n${contextText}` },
  ], { maxTokens: 900 });
  if (!result.text) {
    return {
      answer: `The AI provider was unavailable. Verified material found:\n\n${contextText}`,
      citations: context.map((c) => c.citation), mode: "provider", refused: false,
    };
  }
  return { answer: result.text, citations: context.map((c) => c.citation), mode: "provider", refused: false };
}
