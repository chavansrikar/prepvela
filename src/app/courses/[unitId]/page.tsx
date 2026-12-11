"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Circle, ExternalLink, Lightbulb, ListChecks } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/display";
import { api } from "@/lib/client/api";

interface Lesson {
  unit: { id: string; name: string; subjectName: string; order: number };
  completed: boolean;
  objectives: string[];
  keyPoints: string[];
  questions: Array<{ id: string; stem: string; difficulty: string; sourceType: string }>;
  sourceUrl: string;
}

export default function Lesson({ params }: { params: Promise<{ unitId: string }> }) {
  const [unitId, setUnitId] = useState("");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  useEffect(() => { params.then((p) => setUnitId(p.unitId)).catch(() => {}); }, [params]);
  useEffect(() => { if (unitId) api<Lesson>(`/api/courses/${unitId}`).then(setLesson).catch(() => {}); }, [unitId]);

  async function toggle() {
    if (!lesson) return;
    const next = !lesson.completed;
    await api(`/api/courses/${unitId}/complete`, { method: "POST", body: JSON.stringify({ completed: next }) }).catch(() => {});
    setLesson({ ...lesson, completed: next });
  }

  if (!lesson) return <Card><p className="text-sm text-[var(--muted)]">Loading lesson…</p></Card>;

  return (
    <div className="space-y-5 fade-in">
      <Link href="/courses" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)]"><ArrowLeft size={14} /> All units</Link>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">Unit {lesson.unit.order} · {lesson.unit.subjectName}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{lesson.unit.name}</h1>
      </div>

      <Card className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {lesson.completed ? <Check size={18} className="text-[var(--success)]" /> : <Circle size={18} className="text-[var(--muted)]" />}
          <span className="text-sm font-semibold">{lesson.completed ? "Unit completed" : "Mark this unit complete when you're done"}</span>
        </div>
        <Button size="sm" variant={lesson.completed ? "outline" : "default"} onClick={() => void toggle()}>{lesson.completed ? "Undo" : "Complete"}</Button>
      </Card>

      <Card>
        <SectionHeader eyebrow="Goals" title="Learning objectives" action={<ListChecks size={18} className="text-[var(--primary)]" />} />
        <ul className="space-y-2 text-sm">
          {lesson.objectives.map((o) => <li key={o} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-[var(--success)]" />{o}</li>)}
        </ul>
      </Card>

      <Card>
        <SectionHeader eyebrow="Study notes" title="Key points" action={<Lightbulb size={18} className="text-[var(--warning)]" />} />
        <div className="space-y-3">
          {lesson.keyPoints.map((p, i) => <p key={i} className="rounded-xl bg-[var(--surface-2)] p-3 text-sm leading-relaxed">{p}</p>)}
        </div>
        <a href={lesson.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">Official NTA/NMC syllabus <ExternalLink size={12} /></a>
      </Card>

      <Card>
        <SectionHeader eyebrow="Apply it" title="Practice from this unit" />
        <div className="space-y-2">
          {lesson.questions.slice(0, 6).map((q) => (
            <div key={q.id} className="rounded-xl border border-[var(--border)] p-3">
              <div className="flex items-center gap-2"><Badge tone={q.sourceType === "official_pyq" ? "pyq" : "expert"}>{q.sourceType === "official_pyq" ? "PYQ" : "Practice"}</Badge><Badge>{q.difficulty}</Badge></div>
              <p className="mt-2 text-sm leading-relaxed">{q.stem}</p>
            </div>
          ))}
          {lesson.questions.length === 0 && <p className="text-sm text-[var(--muted)]">Practice questions for this unit will appear once published.</p>}
        </div>
        <Link href="/practice" className="mt-3 inline-block"><Button size="sm">Practise this topic</Button></Link>
      </Card>
    </div>
  );
}
