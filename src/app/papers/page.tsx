"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileText, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeader, EmptyState } from "@/components/ui/display";
import { api } from "@/lib/client/api";

interface Paper { title: string; year: number; setCode: string | null; language: string; shift: number; url: string | null }
interface Catalog { papers: Paper[]; years: number[]; total: number; source: string; error?: string }

export default function Papers() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => { api<Catalog>("/api/papers/catalog").then((c) => { setCatalog(c); setYear(c.years[0] ?? null); }).catch(() => {}); }, []);

  const shown = (catalog?.papers ?? []).filter((p) => year === null || p.year === year);

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader eyebrow="Official archive" title="Past papers" />
      <Card className="bg-[var(--primary-soft)]">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--muted)]">
          <Info size={16} className="mt-0.5 shrink-0 text-[var(--primary)]" />
          These are every paper NTA currently publishes, loaded live from its official API. We link to the original PDFs rather than rehosting them. Older years are not published there — we will add them only when an official source is verified, never by inventing questions.
        </p>
        <a href={catalog?.source} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)]">
          View official source <ExternalLink size={12} />
        </a>
      </Card>

      {catalog?.error && <p className="text-xs text-[var(--danger)]">Live catalog unavailable: {catalog.error}</p>}
      {catalog && (
        <div className="flex flex-wrap gap-2">
          {catalog.years.map((y) => <Button key={y} size="sm" variant={year === y ? "default" : "outline"} onClick={() => setYear(y)}>{y}</Button>)}
        </div>
      )}

      <div className="space-y-2">
        {shown.map((p, i) => (
          <Card key={`${p.title}-${i}`} className="card-hover flex items-center justify-between gap-3 p-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--muted)]"><FileText size={17} /></span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{p.language} · Set {p.setCode ?? "—"} · Shift {p.shift}</p>
                <p className="truncate text-[11px] text-[var(--muted)]">{p.title}</p>
              </div>
            </div>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noreferrer" className="shrink-0 rounded-xl p-2 text-[var(--primary)] hover:bg-[var(--primary-soft)]" aria-label="Open official PDF"><ExternalLink size={17} /></a>
            ) : <Badge>No PDF</Badge>}
          </Card>
        ))}
        {catalog && shown.length === 0 && <EmptyState icon={<FileText size={20} />} title="No papers listed" body="Check the official NTA source directly." />}
      </div>
      {catalog && <p className="text-center text-[11px] text-[var(--muted)]">{catalog.total} official papers in the NTA archive · shown: {shown.length}</p>}
    </div>
  );
}
