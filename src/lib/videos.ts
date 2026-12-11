import { SAMPLE_QUESTIONS, SYLLABUS_UNITS } from "./seed/exams";
import { PRACTICE_BANK } from "./seed/practice-bank";
import { EXPANDED_BANK } from "./seed/expanded-bank";
import { VARIED_BANK } from "./seed/varied-bank";

const yt = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export interface VideoSuggestion {
  title: string;
  note: string;
  url: string;
}

/** Curated search links, not invented video IDs. Learners open verified results on YouTube. */
export function videoSuggestions(unitName: string, subjectName: string): VideoSuggestion[] {
  const s = subjectName.toLowerCase();
  return [
    { title: "NCERT concept walkthrough", note: "Textbook-aligned explanation", url: yt(`${subjectName} ${unitName} NCERT class 11 12 explanation`) },
    { title: "NEET-focused concept + examples", note: "Exam-oriented with solved examples", url: yt(`NEET UG ${unitName} concept with real life examples`) },
    { title: "Previous-year question solving", note: "PYQ pattern and traps", url: yt(`NEET ${unitName} previous year questions solved ${s}`) },
    { title: "Visual revision in 15 minutes", note: "Fast recap before practice", url: yt(`${unitName} NEET revision one shot ${s}`) },
  ];
}

export const OFFICIAL_VIDEO_RESOURCES = [
  { title: "NTA Exam Prep Karo", url: "https://examprepkaro.nta.gov.in/", note: "Official free preparation resource" },
  { title: "NTA past papers & syllabus", url: "https://www.nta.gov.in/prepare/", note: "Official documents" },
  { title: "NCERT textbooks", url: "https://ncert.nic.in/textbook.php", note: "Primary reference for NEET" },
];

const allQuestions = [...SAMPLE_QUESTIONS, ...PRACTICE_BANK, ...EXPANDED_BANK, ...VARIED_BANK];

export function examplesForUnit(unitId: string) {
  return allQuestions
    .filter((q) => q.chapterId === unitId)
    .slice(0, 4)
    .map((q) => ({ topic: q.topicName ?? q.chapterName ?? "Concept", text: q.explanation }));
}

export function unitInfo(unitId: string) {
  return SYLLABUS_UNITS.find((u) => u.id === unitId) ?? null;
}
