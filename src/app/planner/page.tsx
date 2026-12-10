"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/client/api";

interface Task { id: string; date: string; title: string; type: string; done: boolean }
interface Plan { id: string; config: { targetDate: string }; tasks: Task[] }

export default function Planner() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [active, setActive] = useState<Plan | null>(null);
  const [form, setForm] = useState({
    targetDate: "2027-05-02", dailyHours: "2", weakTopics: "friction, chemical bonding",
    completedChapters: "", revisionFrequencyDays: "7",
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Plan[]>("/api/plans").then((p) => { setPlans(p); setActive(p[0] ?? null); }).catch(() => {});
  }, []);

  async function generate() {
    setBusy(true);
    try {
      const plan = await api<Plan>("/api/plans/generate", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          dailyHours: Number(form.dailyHours),
          revisionFrequencyDays: Number(form.revisionFrequencyDays),
          weakTopics: form.weakTopics.split(",").map((s) => s.trim()).filter(Boolean),
          completedChapters: form.completedChapters.split(",").map((s) => s.trim()).filter(Boolean),
          availableDays: [0, 1, 2, 3, 4, 5, 6],
        }),
      });
      setPlans((p) => [plan, ...p]); setActive(plan);
    } finally { setBusy(false); }
  }

  async function toggle(task: Task) {
    if (!active) return;
    const tasks = active.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t));
    setActive({ ...active, tasks });
    await api(`/api/plans/${active.id}`, { method: "PATCH", body: JSON.stringify({ tasks }) }).catch(() => {});
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Planner</p>
        <h1 className="text-2xl font-bold">Your study plan</h1>
        <CardMuted className="mt-1">Generated from your constraints, editable by you, updated as you perform.</CardMuted>
      </div>

      <Card className="space-y-3">
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Target exam date</span>
          <input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Daily study hours</span>
          <input type="number" step="0.5" min="0.5" max="16" value={form.dailyHours} onChange={(e) => setForm({ ...form, dailyHours: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Weak topics (comma separated)</span>
          <input value={form.weakTopics} onChange={(e) => setForm({ ...form, weakTopics: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Completed chapters (unit IDs)</span>
          <input value={form.completedChapters} onChange={(e) => setForm({ ...form, completedChapters: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Revision every N days</span>
          <input type="number" min="1" max="30" value={form.revisionFrequencyDays} onChange={(e) => setForm({ ...form, revisionFrequencyDays: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        {plans.length > 0 && <p className="text-[11px] text-[var(--muted)]">{plans.length} saved plan(s). Showing the most recent.</p>}
        <Button className="w-full" onClick={() => void generate()} disabled={busy}>{busy ? "Generating…" : "Generate plan"}</Button>
      </Card>

      {active && (
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Daily tasks</CardTitle>
            <Badge>{active.tasks.filter((t) => t.done).length}/{active.tasks.length} done</Badge>
          </div>
          <div className="mt-3 space-y-2">
            {active.tasks.slice(0, 40).map((t) => (
              <button key={t.id} onClick={() => void toggle(t)} className="flex w-full items-start gap-3 rounded-xl border border-[var(--border)] p-3 text-left">
                <input type="checkbox" checked={t.done} readOnly className="mt-1" />
                <span className="flex-1"><span className="block text-sm">{t.title}</span>
                  <span className="text-[11px] text-[var(--muted)]">{t.date} · {t.type}</span></span>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
