"use client";

import { useEffect, useState } from "react";
import { Shield, FileCheck2, UploadCloud, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeader, StatCard, EmptyState } from "@/components/ui/display";
import { api } from "@/lib/client/api";

const sha = "a".repeat(64);

export default function Admin() {
  const [overview, setOverview] = useState<Record<string, any> | null>(null);
  const [papers, setPapers] = useState<Array<Record<string, any>>>([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ year: "2026", examSession: "re_examination", sourceUrl: "https://www.nta.gov.in/cms/uploads/", sourceSha256: sha });

  function load() {
    api<Record<string, any>>("/api/admin/overview").then(setOverview).catch((e) => setMessage(e.message));
    api<Array<Record<string, any>>>("/api/admin/papers").then(setPapers).catch(() => {});
  }
  useEffect(load, []);

  async function createPaper() {
    setMessage("");
    try {
      await api("/api/admin/papers", {
        method: "POST",
        body: JSON.stringify({ examId: "exam_neet_ug", year: Number(form.year), examSession: form.examSession,
          sourceUrl: form.sourceUrl, sourceSha256: form.sourceSha256, totalQuestions: 180 }),
      });
      setMessage("Paper source registered. Ingest digitised, human-verified questions next.");
      load();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Failed"); }
  }

  async function publish(id: string) {
    setMessage("");
    try {
      await api(`/api/admin/papers/${id}/publish`, { method: "POST", body: "{}" });
      setMessage("Paper published by owner."); load();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader eyebrow="Owner console" title="Control centre" action={<Shield size={20} className="text-[var(--primary)]" />} />
      {message && <p className="rounded-xl bg-[var(--primary-soft)] p-3 text-xs font-semibold text-[var(--primary)]">{message}</p>}

      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={<FileCheck2 size={15} />} label="Papers" value={String(overview?.papers ?? 0)} />
        <StatCard icon={<UploadCloud size={15} />} label="Questions" value={String(overview?.questions ?? 0)} tone="accent" />
      </div>

      <Card>
        <SectionHeader eyebrow="Verified sources only" title="Register a paper" />
        <div className="space-y-3">
          {([["year", "Year"], ["examSession", "Session (main / re_examination)"], ["sourceUrl", "Official source URL"], ["sourceSha256", "Source SHA-256"]] as const).map(([k, label]) => (
            <label key={k} className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">{label}</span>
              <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs" /></label>
          ))}
          <p className="text-[11px] leading-relaxed text-[var(--muted)]">Only NTA/NMC domains are accepted. Questions must be OCR'd and human double-entered, with final/provisional key status and a named verifier before publication.</p>
          <Button className="w-full press" onClick={() => void createPaper()}>Register source</Button>
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Approval queue" title="Papers" />
        <div className="space-y-2">
          {papers.map((p) => (
            <div key={String(p.id)} className="rounded-xl border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{p.year} · {p.examSession}</p>
                <Badge tone={p.status === "published" ? "success" : "neutral"}>{p.status}</Badge>
              </div>
              <p className="mt-1 truncate text-[11px] text-[var(--muted)]">{p.sourceUrl}</p>
              {p.status !== "published" && <Button size="sm" variant="outline" className="mt-2" onClick={() => void publish(String(p.id))}>Approve & publish</Button>}
            </div>
          ))}
          {papers.length === 0 && <EmptyState icon={<FileCheck2 size={20} />} title="No papers registered" body="Register an official source to begin the verification workflow." />}
        </div>
      </Card>
      <p className="text-center text-[11px] text-[var(--muted)]">Human approval is mandatory. Agents and reviewers cannot publish content.</p>
    </div>
  );
}
