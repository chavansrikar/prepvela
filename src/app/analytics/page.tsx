"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { api } from "@/lib/client/api";

interface Mistake { id: string; questionId: string; subjectName: string; chapterName?: string; topicName?: string; difficulty: string; at: string }
interface Stats { totalAttempts: number; uniqueQuestions: number; accuracy: number; bySubject: Array<{ label: string; total: number; correct: number; accuracy: number }>; streak: { currentStreak: number; longestStreak: number; totalActiveDays: number } }

export default function Analytics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  useEffect(() => {
    api<Stats>("/api/stats").then(setStats).catch(() => {});
    api<Mistake[]>("/api/mistakes").then(setMistakes).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Analyze</p>
        <h1 className="text-2xl font-bold">Your preparation</h1>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Attempts", stats?.totalAttempts ?? 0], ["Unique", stats?.uniqueQuestions ?? 0], ["Accuracy", `${stats?.accuracy ?? 0}%`]].map(([l, v]) => (
          <Card key={String(l)} className="p-3"><p className="tabular text-xl font-bold">{v}</p><p className="text-[11px] text-[var(--muted)]">{l}</p></Card>
        ))}
      </div>

      <Card>
        <CardTitle>Subject accuracy</CardTitle>
        <CardMuted className="mt-1">Tap a subject on the dashboard to reach these records.</CardMuted>
        <div className="mt-3 space-y-3">
          {(stats?.bySubject ?? []).map((s) => (
            <div key={s.label}>
              <div className="flex justify-between text-sm"><span>{s.label}</span><span className="tabular">{s.accuracy}%</span></div>
              <div className="mt-1 h-2 rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${s.accuracy}%` }} /></div>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">{s.correct} correct / {s.total} attempts</p>
            </div>
          ))}
          {(stats?.bySubject ?? []).length === 0 && <CardMuted>No attempts recorded yet.</CardMuted>}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between"><CardTitle>Incorrect question repository</CardTitle>
          <span className="text-xs text-[var(--muted)]">{mistakes.length}</span></div>
        <div className="mt-3 space-y-2">
          {mistakes.map((m) => (
            <div key={m.id} className="rounded-xl border border-[var(--border)] p-3">
              <p className="text-sm font-medium">{m.subjectName}</p>
              <p className="text-xs text-[var(--muted)]">{[m.chapterName, m.topicName].filter(Boolean).join(" · ")} · {m.difficulty}</p>
            </div>
          ))}
          {mistakes.length === 0 && <CardMuted>No wrong answers yet — keep going.</CardMuted>}
        </div>
      </Card>
    </div>
  );
}
