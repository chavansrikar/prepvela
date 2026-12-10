import { SYLLABUS_UNITS } from "@/lib/seed/exams";

export interface PlanRequest {
  examId: string;
  targetDate: string;
  dailyHours: number;
  availableDays: number[];
  weakTopics: string[];
  completedChapters: string[];
  revisionFrequencyDays: number;
}

export interface PlanTask {
  id: string;
  date: string;
  title: string;
  type: "study" | "practice" | "revision" | "mock";
  topicId?: string;
  subjectId?: string;
  done: boolean;
}

export function generatePlan(req: PlanRequest, today = new Date().toISOString().slice(0, 10)): { config: PlanRequest; tasks: PlanTask[] } {
  const start = Date.parse(`${today}T00:00:00Z`);
  const end = Date.parse(`${req.targetDate}T00:00:00Z`);
  const totalDays = Math.max(1, Math.min(365, Math.round((end - start) / 86_400_000)));
  const dateAt = (offset: number) => new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
  const isAvailable = (offset: number) => req.availableDays.includes(new Date(start + offset * 86_400_000).getUTCDay());

  const pending = SYLLABUS_UNITS.filter((u) => !req.completedChapters.includes(u.id));
  const ordered = [
    ...pending.filter((u) => req.weakTopics.some((w) => u.name.toLowerCase().includes(w.toLowerCase()))),
    ...pending.filter((u) => !req.weakTopics.some((w) => u.name.toLowerCase().includes(w.toLowerCase()))),
  ];
  const tasks: PlanTask[] = [];
  let unitIndex = 0;
  const slots = Math.max(1, Math.floor((totalDays * Math.max(1, req.availableDays.length)) / 7));

  for (let offset = 0; offset < totalDays && tasks.length < 120; offset += 1) {
    if (!isAvailable(offset)) continue;
    const date = dateAt(offset);
    if (offset > 0 && offset % Math.max(2, req.revisionFrequencyDays) === 0) {
      tasks.push({ id: `rev-${date}`, date, title: "Revise completed chapters and incorrect questions", type: "revision", done: false });
    }
    if (offset > 0 && offset % 14 === 0) {
      tasks.push({ id: `mock-${date}`, date, title: "Full-length mock test with review", type: "mock", done: false });
    }
    if (unitIndex < ordered.length) {
      const unit = ordered[unitIndex++];
      tasks.push({
        id: `study-${unit.id}-${date}`, date,
        title: `Study ${unit.subjectName}: ${unit.name}`,
        type: "study", topicId: unit.id, subjectId: unit.subjectId, done: false,
      });
      tasks.push({
        id: `practice-${unit.id}-${date}`, date,
        title: `Practice 20 questions from ${unit.name}`,
        type: "practice", topicId: unit.id, subjectId: unit.subjectId, done: false,
      });
    } else {
      tasks.push({ id: `revision-${date}`, date, title: "Targeted revision of weak topics", type: "revision", done: false });
    }
  }
  tasks.sort((a, b) => a.date.localeCompare(b.date));
  void slots;
  return { config: req, tasks };
}
