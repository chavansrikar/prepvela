import type { DailyActivity, StreakResult } from "./types";

/** Convert a UTC instant to a calendar date in the student's configured time zone. */
export function localDate(iso: string, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(iso));
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return `${get("year")}-${get("month")}-${get("day")}`;
  } catch {
    return iso.slice(0, 10);
  }
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface ActivityThresholds {
  minQuestions: number;
  minStudySeconds: number;
  minTests: number;
}

export const DEFAULT_THRESHOLDS: ActivityThresholds = {
  minQuestions: 10,
  minStudySeconds: 20 * 60,
  minTests: 0,
};

/** Logins and page visits are deliberately not inputs here. */
export function isMeaningful(
  activity: Pick<DailyActivity, "questionsSolved" | "studySeconds" | "testsCompleted">,
  t: ActivityThresholds = DEFAULT_THRESHOLDS,
): boolean {
  return (
    activity.questionsSolved >= t.minQuestions ||
    activity.studySeconds >= t.minStudySeconds ||
    (t.minTests > 0 && activity.testsCompleted >= t.minTests)
  );
}

/**
 * Non-punitive streak: a day only counts when meaningful activity happened.
 * The streak is considered current if the last active day is today or yesterday;
 * missing one day does not reset it (a grace day, not a punishment).
 */
export function computeStreak(activities: DailyActivity[], today: string): StreakResult {
  const active = activities
    .filter((a) => a.meaningfulActivity)
    .map((a) => a.activityDate)
    .sort();
  const unique = [...new Set(active)].sort();
  if (unique.length === 0) return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i += 1) {
    run = addDays(unique[i - 1], 1) === unique[i] ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const last = unique[unique.length - 1];
  let current = 0;
  if (last === today || last === addDays(today, -1) || last === addDays(today, -2)) {
    current = 1;
    let graceUsed = false;
    for (let i = unique.length - 1; i > 0; i -= 1) {
      const gapDays = Math.round(
        (Date.parse(`${unique[i]}T00:00:00Z`) - Date.parse(`${unique[i - 1]}T00:00:00Z`)) / 86_400_000,
      );
      if (gapDays === 1) current += 1;
      else if (gapDays === 2 && !graceUsed) { // one missed day is forgiven, not punished
        current += 1;
        graceUsed = true;
      } else break;
    }
  }

  return {
    currentStreak: current,
    longestStreak: longest,
    totalActiveDays: unique.length,
    lastActiveDate: last,
  };
}

export function mergeActivity(
  existing: DailyActivity | undefined,
  patch: Partial<DailyActivity>,
  thresholds: ActivityThresholds = DEFAULT_THRESHOLDS,
): DailyActivity {
  const merged: DailyActivity = {
    activityDate: patch.activityDate ?? existing?.activityDate ?? "",
    questionsSolved: (existing?.questionsSolved ?? 0) + (patch.questionsSolved ?? 0),
    studySeconds: (existing?.studySeconds ?? 0) + (patch.studySeconds ?? 0),
    testsCompleted: (existing?.testsCompleted ?? 0) + (patch.testsCompleted ?? 0),
    meaningfulActivity: false,
  };
  merged.meaningfulActivity = isMeaningful(merged, thresholds);
  return merged;
}
