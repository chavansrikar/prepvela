import { describe, expect, it } from "vitest";
import { addDays, computeStreak, isMeaningful, localDate, mergeActivity } from "@/lib/streak";
import type { DailyActivity } from "@/lib/types";

const day = (d: string, meaningful = true): DailyActivity => ({
  activityDate: d, questionsSolved: meaningful ? 20 : 1, studySeconds: 0,
  testsCompleted: 0, meaningfulActivity: meaningful,
});

describe("timezone-aware dates", () => {
  it("uses the student's local calendar day", () => {
    // 2026-06-21 20:30 UTC is already 22 June in Kolkata.
    expect(localDate("2026-06-21T20:30:00Z", "Asia/Kolkata")).toBe("2026-06-22");
    expect(localDate("2026-06-21T20:30:00Z", "UTC")).toBe("2026-06-21");
  });
  it("adds calendar days across month boundaries", () => {
    expect(addDays("2026-06-30", 1)).toBe("2026-07-01");
  });
});

describe("meaningful activity", () => {
  it("does not count a login/visit", () => {
    expect(isMeaningful({ questionsSolved: 1, studySeconds: 5, testsCompleted: 0 })).toBe(false);
  });
  it("counts question or study thresholds", () => {
    expect(isMeaningful({ questionsSolved: 10, studySeconds: 0, testsCompleted: 0 })).toBe(true);
    expect(isMeaningful({ questionsSolved: 0, studySeconds: 1200, testsCompleted: 0 })).toBe(true);
  });
  it("merges increments and recomputes the flag", () => {
    const merged = mergeActivity(undefined, { activityDate: "2026-12-10", questionsSolved: 6, studySeconds: 300 });
    expect(merged.meaningfulActivity).toBe(false);
    const again = mergeActivity(merged, { questionsSolved: 5, studySeconds: 1000 });
    expect(again.questionsSolved).toBe(11);
    expect(again.meaningfulActivity).toBe(true);
  });
});

describe("streaks", () => {
  it("counts consecutive active days", () => {
    const days = [day("2026-12-08"), day("2026-12-09"), day("2026-12-10")];
    expect(computeStreak(days, "2026-12-10")).toMatchObject({ currentStreak: 3, longestStreak: 3, totalActiveDays: 3 });
  });
  it("keeps the streak alive for one missed day (non-punitive)", () => {
    const days = [day("2026-12-07"), day("2026-12-08"), day("2026-12-10")];
    expect(computeStreak(days, "2026-12-10").currentStreak).toBe(3);
  });
  it("resets after two missed days", () => {
    const days = [day("2026-12-05"), day("2026-12-06")];
    expect(computeStreak(days, "2026-12-10").currentStreak).toBe(0);
  });
  it("ignores non-meaningful days", () => {
    const days = [day("2026-12-08"), day("2026-12-09", false), day("2026-12-10")];
    expect(computeStreak(days, "2026-12-10").totalActiveDays).toBe(2);
  });
});
