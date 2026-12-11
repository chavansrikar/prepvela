"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Circle, ExternalLink, Lightbulb, ListChecks, PlayCircle, Video } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/display";
import { api } from "@/lib/client/api";

interface Videos {
  unitName: string; subjectName: string;
  suggestions: Array<{ title: string; note: string; url: string }>;
  examples: Array<{ topic: string; text: string }>;
  official: Array<{ title: string; url: string; note: string }>;
}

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
  const [videos, setVideos] = useState<Videos | null>(null);
  useEffect(() => { params.then((p) => setUnitId(p.unitId)).catch(() => {}); }, [params]);
  useEffect(() => {
    if (!unitId) return;
    api<Lesson>(`/api/courses/${unitId}`).then(setLesson).catch(() => {});
    api<Videos>(`/api/videos?unit=${unitId}`).then(setVideos).catch(() => {});
  }, [unitId]);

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
        <SectionHeader eyebrow="Watch & relate" title="Videos for this topic" action={<Video size={18} className="text-[var(--danger)]" />} />
        <p className="mb-3 text-[11px] leading-relaxed text-[var(--muted)]">
          Curated YouTube searches and official resources — we link to results rather than inventing video IDs.
        </p>
        <div className="space-y-2">
          {(videos?.suggestions ?? []).map((v) => (
            <a key={v.title} href={v.url} target="_blank" rel="noreferrer" className="card-hover flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]"><PlayCircle size={18} /></span>
              <span className="flex-1"><span className="block text-sm font-semibold">{v.title}</span><span className="block text-[11px] text-[var(--muted)]">{v.note}</span></span>
              <ExternalLink size={15} className="text-[var(--muted)]" />
            </a>
          ))}
        </div>
        {videos?.examples && videos.examples.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold">Real-life connections from this unit</p>
            <div className="space-y-2">
              {videos.examples.map((e, i) => (
                <div key={i} className="rounded-xl bg-[var(--accent-soft)] p-3">
                  <p className="text-[11px] font-bold text-[var(--accent)]">{e.topic}</p>
                  <p className="mt-1 text-xs leading-relaxed">{e.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="mb-2 text-xs font-bold">Official video & study resources</p>
          <div className="flex flex-wrap gap-2">
            {videos?.official.map((o) => (
              <a key={o.title} href={o.url} target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--primary)]">{o.title} ↗</a>
            ))}
          </div>
        </div>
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
