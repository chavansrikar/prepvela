"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { openDB, type IDBPDatabase } from "idb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/client/api";
import { fmtDuration } from "@/lib/utils";
import type { Question, ResponseAnswer } from "@/lib/types";

const DB_NAME = "prepvela-cbt";
const STORE = "answers";

interface SessionInfo { sessionId: string; endsAtMs: number; questionIds: string[] }

async function db(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, 1, { upgrade(d) { if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE); } });
}
const key = (sessionId: string, qid: string) => `${sessionId}:${qid}`;

async function saveAnswer(sessionId: string, qid: string, answer: ResponseAnswer) {
  const d = await db();
  await d.put(STORE, { ...answer, updatedAt: Date.now() }, key(sessionId, qid));
}

export default function Mock() {
  const router = useRouter();
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, ResponseAnswer>>({});
  const [textAnswer, setTextAnswer] = useState("");
  const [index, setIndex] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [syncState, setSyncState] = useState<"saved" | "syncing" | "offline">("saved");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const cached = localStorage.getItem("prepvela-session");
      let s: SessionInfo;
      if (cached) s = JSON.parse(cached);
      else {
        s = await api<SessionInfo>("/api/sessions", { method: "POST", body: JSON.stringify({}) });
        localStorage.setItem("prepvela-session", JSON.stringify(s));
      }
      if (!alive) return;
      setSession(s);
      const all: Question[] = [];
      let cursor = 0;
      while (true) {
        const page = await api<Question[]>(`/api/questions?limit=100&cursor=${cursor}`);
        all.push(...page);
        cursor += page.length;
        if (page.length < 100) break;
      }
      const ordered = s.questionIds.map((id) => all.find((q) => q.id === id)).filter(Boolean) as Question[];
      setQuestions(ordered);
      const d = await db();
      const tx = d.transaction(STORE, "readonly");
      const stored: Record<string, ResponseAnswer> = {};
      for (const q of ordered) {
        const value = await tx.store.get(key(s.sessionId, q.id));
        if (value) stored[q.id] = value;
      }
      setAnswers(stored);
    })().catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const syncAll = useCallback(async () => {
    if (!session || Object.keys(answers).length === 0) return;
    setSyncState("syncing");
    try {
      await api(`/api/sessions/${session.sessionId}/sync`, {
        method: "POST",
        body: JSON.stringify({ syncVersion: Date.now(), answers }),
      });
      setSyncState("saved");
    } catch { setSyncState("offline"); }
  }, [session, answers]);

  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => void syncAll(), 8000);
    return () => clearInterval(t);
  }, [session, syncAll]);

  async function choose(value: string) {
    if (!session || !questions[index]) return;
    const q = questions[index];
    const answer: ResponseAnswer = {
      questionId: q.id,
      selectedOptionIds: [value],
      timeSpentMs: 0,
      visited: true,
      markedForReview: answers[q.id]?.markedForReview ?? false,
    };
    setAnswers((a) => ({ ...a, [q.id]: answer }));
    await saveAnswer(session.sessionId, q.id, answer);
  }

  async function toggleReview() {
    if (!session || !questions[index]) return;
    const q = questions[index];
    const existing = answers[q.id] ?? { questionId: q.id, selectedOptionIds: [], timeSpentMs: 0, visited: true, markedForReview: false };
    const next = { ...existing, markedForReview: !existing.markedForReview };
    setAnswers((a) => ({ ...a, [q.id]: next }));
    await saveAnswer(session.sessionId, q.id, next);
  }

  async function submit() {
    if (!session) return;
    setSubmitting(true);
    await syncAll();
    try {
      const res = await api<{ resultId: string }>(`/api/sessions/${session.sessionId}/submit`, {
        method: "POST", headers: { "Idempotency-Key": session.sessionId }, body: JSON.stringify({}),
      });
      localStorage.removeItem("prepvela-session");
      router.push(`/results/${res.resultId}`);
    } catch (e) {
      setSubmitting(false);
      alert(e instanceof Error ? e.message : "Submission failed");
    }
  }

  const q = questions[index];
  const isTextAnswer = q?.type === "numerical" || q?.type === "fill_blank";
  useEffect(() => {
    if (q) setTextAnswer(answers[q.id]?.selectedOptionIds[0] ?? "");
    // Only reset when the displayed question changes; answers sync separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id]);
  const remaining = session ? Math.max(0, Math.ceil((session.endsAtMs - now) / 1000)) : 0;
  const answered = useMemo(() => Object.values(answers).filter((a) => a.selectedOptionIds.length > 0).length, [answers]);
  const marked = useMemo(() => Object.values(answers).filter((a) => a.markedForReview).length, [answers]);

  if (!session || !q) {
    return <Card><p className="text-sm text-[var(--muted)]">Starting your mock test…</p></Card>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <div><p className="text-xs font-semibold">NEET UG mock · sample set</p>
          <p className="text-[11px] text-[var(--muted)]">Version: 2026 notified</p></div>
        <div className="text-right">
          <p className={`tabular text-lg font-bold ${remaining < 300 ? "text-[var(--danger)]" : ""}`}>{fmtDuration(remaining)}</p>
          <p className="text-[10px] text-[var(--muted)]">{syncState === "saved" ? "Answers saved" : syncState === "syncing" ? "Syncing…" : "Offline — queued"}</p>
        </div>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge tone="expert">Not a PYQ</Badge>
          <Badge>{q.difficulty}</Badge>
          <span className="text-xs text-[var(--muted)]">{q.subjectName} · {q.chapterName}</span>
        </div>
        <p className="text-base leading-relaxed">{q.stem}</p>
        {isTextAnswer ? (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Your answer</span>
            <input value={textAnswer} onChange={(e) => { setTextAnswer(e.target.value); if (e.target.value.trim()) void choose(e.target.value.trim()); }}
              inputMode="decimal" placeholder="Type your answer"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
          </label>
        ) : (
          <div className="space-y-2">
            {q.options.map((o) => (
              <button key={o.id} onClick={() => void choose(o.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm min-h-[44px] ${
                  answers[q.id]?.selectedOptionIds.includes(o.id) ? "border-[var(--primary)] bg-blue-50 dark:bg-blue-950/30" : "border-[var(--border)]"
                }`}>
                <span className="font-bold">{o.label}</span><span>{o.text}</span>
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => void toggleReview()}>
            {answers[q.id]?.markedForReview ? "Marked for review ✓" : "Mark for review"}
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => setPaletteOpen(true)}>Question palette</Button>
        </div>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>
        {index < questions.length - 1
          ? <Button onClick={() => setIndex(index + 1)}>Next</Button>
          : <Button variant="danger" onClick={() => void submit()} disabled={submitting}>Submit test</Button>}
      </div>

      <p className="text-center text-[11px] text-[var(--muted)]">Answered {answered} / {questions.length} · Marked {marked}</p>

      {paletteOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50" onClick={() => setPaletteOpen(false)}>
          <div className="w-full max-w-2xl rounded-t-2xl bg-[var(--surface)] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Question palette</h2>
              <Button size="sm" variant="ghost" onClick={() => setPaletteOpen(false)}>Close</Button></div>
            <div className="grid grid-cols-6 gap-2">
              {questions.map((item, i) => (
                <button key={item.id}
                  onClick={() => { setIndex(i); setPaletteOpen(false); }}
                  className={`h-10 rounded-lg border text-sm font-semibold ${
                    answers[item.id]?.markedForReview ? "border-[var(--accent)] bg-violet-100 text-violet-900" :
                    answers[item.id]?.selectedOptionIds.length ? "border-[var(--primary)] bg-blue-100 text-blue-900" : "border-[var(--border)]"
                  }`}>{i + 1}</button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-[var(--muted)]">Blue = answered · Violet = marked for review</p>
          </div>
        </div>
      )}
    </div>
  );
}
