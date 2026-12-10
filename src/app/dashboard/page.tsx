"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client/api";
import { fmtScore } from "@/lib/utils";

interface Stats {
  totalAttempts: number; uniqueQuestions: number; correct: number; incorrect: number;
  accuracy: number; testsCompleted: number; averageScore: number;
  bySubject: Array<{ label: string; total: number; correct: number; accuracy: number }>;
  streak: { currentStreak: number; longestStreak: number; totalActiveDays: number };
  activity: Array<{ activityDate: string; meaningfulActivity: boolean; questionsSolved: number }>;
  results: Array<{ id: string; at: string; totalScore: number; maxScore: number }>;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className="tabular mt-1 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-[var(--muted)]">{sub}</p>}
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [profile, setProfile] = useState<{ fullName: string } | null>(null);
  useEffect(() => {
    api<Stats>("/api/stats").then(setStats).catch(() => setStats(null));
    api<{ fullName: string } | null>("/api/profile").then(setProfile).catch(() => setProfile(null));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">NEET UG · 2027</p>
          <h1 className="text-2xl font-bold">{profile ? `Welcome, ${profile.fullName.split(" ")[0]}` : "Your dashboard"}</h1>
        </div>
        <Badge tone="expert">Sample data</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Current streak" value={String(stats?.streak.currentStreak ?? 0)} sub={`Longest ${stats?.streak.longestStreak ?? 0}`} />
        <Stat label="Accuracy" value={`${stats?.accuracy ?? 0}%`} sub={`${stats?.correct ?? 0} correct of ${stats?.totalAttempts ?? 0}`} />
        <Stat label="Questions solved" value={String(stats?.totalAttempts ?? 0)} sub={`${stats?.uniqueQuestions ?? 0} unique`} />
        <Stat label="Mocks completed" value={String(stats?.testsCompleted ?? 0)} sub={`Avg ${fmtScore(stats?.averageScore ?? 0)}`} />
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Subject accuracy</CardTitle>
          <Link href="/analytics" className="text-xs font-semibold text-[var(--primary)]">Details</Link>
        </div>
        <div className="mt-3 space-y-3">
          {(stats?.bySubject ?? []).length === 0 && <CardMuted>Practice some questions to see subject accuracy.</CardMuted>}
          {(stats?.bySubject ?? []).map((s) => (
            <div key={s.label}>
              <div className="flex justify-between text-xs"><span className="font-medium">{s.label}</span><span className="tabular">{s.accuracy}%</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${s.accuracy}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Activity calendar</CardTitle>
        <CardMuted className="mt-1">A day counts only with meaningful practice — never a login.</CardMuted>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(stats?.activity ?? []).slice(-35).map((a) => (
            <span key={a.activityDate} title={`${a.activityDate}: ${a.questionsSolved} questions`}
              className={`h-6 w-6 rounded-md ${a.meaningfulActivity ? "bg-[var(--primary)]" : "bg-[var(--surface-2)] border border-[var(--border)]"}`} />
          ))}
          {(stats?.activity ?? []).length === 0 && <CardMuted>No activity yet.</CardMuted>}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/practice"><Button className="w-full">Practice</Button></Link>
        <Link href="/mock"><Button variant="outline" className="w-full">Full mock</Button></Link>
        <Link href="/planner"><Button variant="outline" className="w-full">Study planner</Button></Link>
        <Link href="/ai-lab"><Button variant="outline" className="w-full">AI question lab</Button></Link>
      </div>

      <Card>
        <CardTitle>Recent tests</CardTitle>
        <div className="mt-2 space-y-2">
          {(stats?.results ?? []).slice(-5).reverse().map((r) => (
            <Link key={r.id} href={`/results/${r.id}`} className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-sm">
              <span className="tabular font-semibold">{fmtScore(r.totalScore)} / {r.maxScore}</span>
              <span className="text-xs text-[var(--muted)]">{new Date(r.at).toLocaleDateString()}</span>
            </Link>
          ))}
          {(stats?.results ?? []).length === 0 && <CardMuted>No mock tests yet.</CardMuted>}
        </div>
      </Card>
    </div>
  );
}
