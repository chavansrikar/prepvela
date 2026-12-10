"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/client/api";

interface Item { id: string; passed: boolean; readyForReview: boolean; stages: Array<{ stage: string; passed: boolean; issues: string[]; needsHumanReview: boolean }> }
interface Generation { jobId: string; mode: string; error?: string; items: Item[] }

export default function AiLab() {
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");
  const [subject, setSubject] = useState("");
  const [result, setResult] = useState<Generation | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function generate() {
    setBusy(true); setMessage("");
    try {
      setResult(await api<Generation>("/api/ai/quiz/generate", {
        method: "POST",
        body: JSON.stringify({ count, difficulty, subjectId: subject || undefined, formats: ["mcq"] }),
      }));
    } catch (e) { setMessage(e instanceof Error ? e.message : "Generation failed"); }
    finally { setBusy(false); }
  }

  async function approve(questionKey: string) {
    if (!result) return;
    try {
      await api(`/api/ai/generations/${result.jobId}/approve`, {
        method: "POST", body: JSON.stringify({ questionKey }),
      });
      setMessage(`Approved ${questionKey}. It is now a labelled AI-generated practice question.`);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Approval failed"); }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">AI lab</p>
        <h1 className="text-2xl font-bold">Question generation</h1>
        <CardMuted className="mt-1">Every draft passes nine checks. Nothing is published without owner approval.</CardMuted>
      </div>

      <Card className="space-y-3">
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Subject ID (optional)</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="phy, chem, bot, zoo"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Difficulty</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select></label>
        <div className="flex flex-wrap gap-2">
          {[10, 20, 30, 50].map((n) => (
            <Button key={n} size="sm" variant={count === n ? "default" : "outline"} onClick={() => setCount(n)}>{n} MCQs</Button>
          ))}
        </div>
        <Button className="w-full" onClick={() => void generate()} disabled={busy}>{busy ? "Generating…" : "Generate quiz"}</Button>
      </Card>

      {message && <p className="text-sm text-[var(--primary)]">{message}</p>}
      {result && (
        <Card>
          <div className="flex items-center gap-2">
            <CardTitle>Generation {result.jobId.slice(0, 8)}</CardTitle>
            <Badge tone={result.mode === "provider" ? "ai" : "neutral"}>{result.mode}</Badge>
          </div>
          {result.error && <CardMuted className="mt-2">{result.error}</CardMuted>}
          <div className="mt-3 space-y-2">
            {result.items.map((item) => (
              <div key={item.id} className="rounded-xl border border-[var(--border)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono">{item.id.slice(0, 18)}</span>
                  <div className="flex items-center gap-2">
                    <Badge tone={item.readyForReview ? "expert" : "danger"}>{item.readyForReview ? "Review ready" : "Failed"}</Badge>
                    <Button size="sm" variant="outline" disabled={!item.readyForReview} onClick={() => void approve(item.id)}>Approve</Button>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-[var(--muted)]">
                  {item.stages.filter((s) => !s.passed).map((s) => `${s.stage}: ${s.issues.join("; ")}`).join(" · ") || "All deterministic checks passed; factual review still required."}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
