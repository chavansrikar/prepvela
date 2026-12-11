"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, Check, ArrowRight, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeader, ProgressRing, EmptyState } from "@/components/ui/display";
import { api } from "@/lib/client/api";

interface Unit { id: string; name: string; order: number; completed: boolean }
interface CourseData {
  course: { id: string; name: string; exam: string; version: string; sourceUrl: string; subjects: Array<{ id: string; name: string; units: Unit[] }> };
  completed: number; total: number;
}

export default function Courses() {
  const [data, setData] = useState<CourseData | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  useEffect(() => { api<CourseData>("/api/courses").then((d) => { setData(d); setSubject(d.course.subjects[0]?.id ?? null); }).catch(() => {}); }, []);

  const subjects = data?.course.subjects ?? [];
  const active = subjects.find((s) => s.id === subject) ?? subjects[0];
  const percent = data?.total ? Math.round((data.completed / data.total) * 100) : 0;

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader eyebrow="Structured learning" title="Your course" />
      <section className="relative overflow-hidden rounded-3xl gradient-bg p-5 text-white shadow-lg">
        <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold text-white/90"><GraduationCap size={17} /> {data?.course.exam ?? "NEET UG"}</p>
            <h1 className="mt-2 text-xl font-extrabold leading-tight">{data?.course.name ?? "Loading course…"}</h1>
            <p className="mt-1 text-xs text-white/80">{data?.course.version ?? ""} · {data?.completed ?? 0}/{data?.total ?? 0} units done</p>
            <a href={data?.course.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold underline">Official syllabus PDF ↗</a>
          </div>
          <div className="rounded-2xl bg-white/15 p-2 backdrop-blur"><ProgressRing value={percent} size={82} label="course" /></div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {subjects.map((s) => (
          <Button key={s.id} size="sm" variant={subject === s.id ? "default" : "outline"} onClick={() => setSubject(s.id)}>{s.name}</Button>
        ))}
      </div>

      {!active && <EmptyState icon={<BookOpen size={20} />} title="No units yet" body="Course content is being prepared." />}
      {active && (
        <div className="space-y-2">
          {active.units.map((u) => (
            <Link key={u.id} href={`/courses/${u.id}`} className="card-hover flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${u.completed ? "bg-[var(--success-soft)] text-[var(--success)]" : "bg-[var(--primary-soft)] text-[var(--primary)]"}`}>
                {u.completed ? <Check size={17} /> : String(u.order).padStart(2, "0")}
              </span>
              <span className="flex-1 text-sm font-semibold">{u.name}</span>
              <ArrowRight size={16} className="text-[var(--muted)]" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
