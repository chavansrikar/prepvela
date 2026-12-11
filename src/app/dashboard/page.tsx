"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Target, ListChecks, ClipboardCheck, ArrowUpRight, Sparkles, TrendingUp, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressRing, SectionHeader, StatCard, EmptyState } from "@/components/ui/display";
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

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [profile, setProfile] = useState<{ fullName: string } | null>(null);
  useEffect(() => {
    api<Stats>("/api/stats").then(setStats).catch(() => {});
    api<{ fullName: string } | null>("/api/profile").then(setProfile).catch(() => {});
  }, []);

  const weakest = [...(stats?.bySubject ?? [])].sort((a, b) => a.accuracy - b.accuracy)[0];
  const dailyGoal = Math.min(100, Math.round(((stats?.totalAttempts ?? 0) % 20) / 20 * 100));

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">NEET UG · 2027</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            {greeting()}{profile ? `, ${profile.fullName.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">Small steps, every day. Let's make today count.</p>
        </div>
        <Badge tone="expert">Sample data</Badge>
      </div>

      <div className="relative overflow-hidden rounded-3xl gradient-bg p-5 text-white shadow-lg">
        <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-white/90"><Flame size={17} className="celebrate" /> preparation streak</div>
            <p className="tabular mt-2 text-4xl font-extrabold leading-none">{stats?.streak.currentStreak ?? 0} <span className="text-base font-semibold">days</span></p>
            <p className="mt-2 text-xs text-white/80">Longest: {stats?.streak.longestStreak ?? 0} days · {stats?.streak.totalActiveDays ?? 0} active days</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-2 backdrop-blur"><ProgressRing value={dailyGoal} size={78} label="today" /></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={<Target size={15} />} label="Accuracy" value={`${stats?.accuracy ?? 0}%`} sub={`${stats?.correct ?? 0} correct of ${stats?.totalAttempts ?? 0}`} tone="success" />
        <StatCard icon={<ListChecks size={15} />} label="Questions" value={String(stats?.totalAttempts ?? 0)} sub={`${stats?.uniqueQuestions ?? 0} unique`} />
        <StatCard icon={<ClipboardCheck size={15} />} label="Mocks" value={String(stats?.testsCompleted ?? 0)} sub={`Avg ${fmtScore(stats?.averageScore ?? 0)}`} tone="accent" />
        <StatCard icon={<TrendingUp size={15} />} label="Active days" value={String(stats?.streak.totalActiveDays ?? 0)} sub={`${(stats?.activity ?? []).length} tracked`} tone="warning" />
      </div>

      <Card className="card-hover">
        <SectionHeader eyebrow="Your next move" title="Study smarter today" action={<Sparkles size={18} className="text-[var(--accent)]" />} />
        <div className="rounded-2xl p-4" style={{ background: "var(--primary-soft)" }}>
          <p className="text-sm font-bold">
            {weakest ? `${weakest.label} needs a little love` : "Start with a short diagnostic"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            {weakest
              ? `You're at ${weakest.accuracy}% accuracy there. A few focused questions can turn it around.`
              : "Answer a handful of questions and we'll show you exactly where to focus."}
          </p>
          <Link href="/practice" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
            Practise now <ArrowUpRight size={14} />
          </Link>
        </div>
      </Card>

      <Card className="card-hover">
        <SectionHeader eyebrow="Consistency" title="Activity calendar" action={<CalendarDays size={18} className="text-[var(--muted)]" />} />
        <div className="flex flex-wrap gap-1.5">
          {(stats?.activity ?? []).slice(-35).map((a) => (
            <span key={a.activityDate} title={`${a.activityDate}: ${a.questionsSolved} questions`}
              className={`h-6 w-6 rounded-md transition ${a.meaningfulActivity ? "gradient-bg shadow-sm" : "bg-[var(--surface-3)]"}`} />
          ))}
          {(stats?.activity ?? []).length === 0 && <EmptyState icon={<CalendarDays size={20} />} title="Nothing tracked yet" body="Solve questions or finish a test to light up a day." />}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/practice"><Button className="w-full press">Practice</Button></Link>
        <Link href="/mock"><Button variant="outline" className="w-full press">Full mock</Button></Link>
        <Link href="/planner"><Button variant="outline" className="w-full press">Study planner</Button></Link>
        <Link href="/ai-lab"><Button variant="outline" className="w-full press">AI question lab</Button></Link>
        <Link href="/papers"><Button variant="outline" className="w-full press">Past papers archive</Button></Link>
        <Link href="/syllabus"><Button variant="outline" className="w-full press">Syllabus</Button></Link>
        <Link href="/videos"><Button variant="outline" className="w-full press">Video library</Button></Link>
      </div>

      <Link href="/admin" className="block text-center text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--primary)]">Owner console →</Link>

      <Card>
        <SectionHeader eyebrow="History" title="Recent tests" action={<Link href="/analytics" className="text-xs font-bold text-[var(--primary)]">See all</Link>} />
        <div className="space-y-2">
          {(stats?.results ?? []).slice(-5).reverse().map((r) => (
            <Link key={r.id} href={`/results/${r.id}`} className="card-hover flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-sm">
              <span className="tabular font-bold">{fmtScore(r.totalScore)} <span className="text-xs font-normal text-[var(--muted)]">/ {r.maxScore}</span></span>
              <span className="flex items-center gap-1 text-xs text-[var(--muted)]">{new Date(r.at).toLocaleDateString()} <ArrowUpRight size={13} /></span>
            </Link>
          ))}
          {(stats?.results ?? []).length === 0 && <EmptyState icon={<ClipboardCheck size={20} />} title="No tests yet" body="Your first mock result will appear here — and it will stay even if you retake." />}
        </div>
      </Card>
    </div>
  );
}
