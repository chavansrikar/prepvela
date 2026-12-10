"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { api } from "@/lib/client/api";

interface Tree {
  version: string;
  sourceUrl: string;
  subjects: Array<{ id: string; name: string; units: Array<{ id: string; name: string; order: number }> }>;
}

export default function Syllabus() {
  const [tree, setTree] = useState<Tree | null>(null);
  const [open, setOpen] = useState<string | null>("phy");
  useEffect(() => { api<Tree>("/api/curriculum/tree").then(setTree).catch(() => {}); }, []);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">NEET UG</p>
        <h1 className="text-2xl font-bold">Syllabus</h1>
        <CardMuted className="mt-1">{tree?.version ?? "Loading notified syllabus…"}</CardMuted>
      </div>
      <Card>
        <p className="text-xs leading-relaxed text-[var(--muted)]">
          The NMC/NTA notified syllabus is the authority. NCERT is a learning reference, not the scope authority.
          Historical versions are preserved for older papers.
        </p>
        {tree?.sourceUrl && <a href={tree.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)]">View official PDF ↗</a>}
      </Card>
      {(tree?.subjects ?? []).map((subject) => (
        <Card key={subject.id} className="p-0">
          <button className="flex w-full items-center justify-between p-4 text-left"
            onClick={() => setOpen(open === subject.id ? null : subject.id)}>
            <CardTitle>{subject.name}</CardTitle>
            <span className="text-sm text-[var(--muted)]">{subject.units.length} units {open === subject.id ? "−" : "+"}</span>
          </button>
          {open === subject.id && (
            <ol className="border-t border-[var(--border)] px-4 py-2 text-sm">
              {subject.units.map((u) => (
                <li key={u.id} className="flex gap-3 border-b border-[var(--border)] py-2 last:border-0">
                  <span className="tabular w-6 shrink-0 text-xs text-[var(--muted)]">{String(u.order).padStart(2, "0")}</span>
                  <span>{u.name}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      ))}
    </div>
  );
}
