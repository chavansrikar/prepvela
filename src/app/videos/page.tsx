"use client";

import { useState } from "react";
import Link from "next/link";
import { PlayCircle, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/display";
import { SYLLABUS_UNITS } from "@/lib/seed/exams";

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export default function Videos() {
  const [subject, setSubject] = useState("phy");
  const subjects = [...new Map(SYLLABUS_UNITS.map((u) => [u.subjectId, u.subjectName])).entries()];
  const units = SYLLABUS_UNITS.filter((u) => u.subjectId === subject);

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader eyebrow="Learn by watching" title="Video library" />
      <p className="text-xs leading-relaxed text-[var(--muted)]">
        One-tap YouTube searches for every notified topic, plus official NTA and NCERT resources. No fabricated video links.
      </p>
      <div className="flex flex-wrap gap-2">
        {subjects.map(([id, name]) => (
          <Button key={id} size="sm" variant={subject === id ? "default" : "outline"} onClick={() => setSubject(id)}>{name}</Button>
        ))}
      </div>
      <div className="space-y-2">
        {units.map((u) => (
          <Card key={u.id} className="card-hover flex items-center gap-3 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]"><PlayCircle size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{u.name}</p>
              <p className="text-[11px] text-[var(--muted)]">Unit {u.order} · {u.subjectName}</p>
            </div>
            <a href={yt(`NEET ${u.subjectName} ${u.name} concept examples`)} target="_blank" rel="noreferrer" aria-label={`YouTube: ${u.name}`} className="rounded-xl p-2 text-[var(--primary)] hover:bg-[var(--primary-soft)]"><ExternalLink size={17} /></a>
            <Link href={`/courses/${u.id}`} className="rounded-xl p-2 text-[var(--muted)] hover:text-[var(--primary)]" aria-label="Open lesson">→</Link>
          </Card>
        ))}
      </div>
      <Card>
        <p className="text-sm font-bold">Official resources</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a href="https://examprepkaro.nta.gov.in/" target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--primary)]">NTA Exam Prep Karo ↗</a>
          <a href="https://www.nta.gov.in/prepare/" target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--primary)]">NTA papers ↗</a>
          <a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--primary)]">NCERT books ↗</a>
        </div>
      </Card>
    </div>
  );
}
