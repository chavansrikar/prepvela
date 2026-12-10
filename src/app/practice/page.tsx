"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client/api";
import type { Question } from "@/lib/types";

export default function Practice() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subject, setSubject] = useState("");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [startedAt] = useState(Date.now());

  useEffect(() => {
    api<Question[]>(`/api/questions${subject ? `?subject=${subject}` : ""}`).then((q) => {
      setQuestions(q); setIndex(0); setSelected([]); setText(""); setRevealed(false);
    }).catch(() => {});
  }, [subject]);

  const q = questions[index];
  const isTextAnswer = q?.type === "numerical" || q?.type === "fill_blank";
  const effectiveSelected = isTextAnswer ? (text.trim() ? [text.trim()] : []) : selected;
  const correct = q
    ? isTextAnswer
      ? !!q.answerText && effectiveSelected[0]?.toLowerCase() === q.answerText.toLowerCase()
      : q.correctOptionIds.length > 0 && effectiveSelected.length === 1 && q.correctOptionIds[0] === effectiveSelected[0]
    : false;

  async function record() {
    if (!q || effectiveSelected.length === 0) return;
    await api("/api/attempts", {
      method: "POST",
      body: JSON.stringify({ attempts: [{
        questionId: q.id, selected: effectiveSelected, correct, timeSpentMs: Math.min(Date.now() - startedAt, 600000),
        source: "topic_practice",
      }] }),
    }).catch(() => {});
  }

  function next() {
    setIndex((i) => i + 1); setSelected([]); setText(""); setRevealed(false);
  }

  const subjects = [...new Set(questions.map((item) => item.subjectId))];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Practice</p>
        <h1 className="text-2xl font-bold">Topic-wise MCQs</h1>
        <CardMuted className="mt-1">Every attempt is recorded. Explanations are our own, never an official key.</CardMuted>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={subject === "" ? "default" : "outline"} onClick={() => setSubject("")}>All</Button>
        {subjects.map((s) => (
          <Button key={s} size="sm" variant={subject === s ? "default" : "outline"} onClick={() => setSubject(s)}>
            {questions.find((q) => q.subjectId === s)?.subjectName}
          </Button>
        ))}
      </div>

      {!q && <Card><CardMuted>No questions available.</CardMuted></Card>}
      {q && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={q.sourceType === "official_pyq" ? "pyq" : q.sourceType === "ai_generated" ? "ai" : "expert"}>
              {q.sourceType === "official_pyq" ? "Official PYQ" : q.sourceType === "ai_generated" ? "AI generated" : "Expert sample"}
            </Badge>
            <Badge>{q.difficulty}</Badge>
            <span className="text-xs text-[var(--muted)]">{q.subjectName} · {q.chapterName}</span>
          </div>
          <p className="text-base leading-relaxed">{q.stem}</p>
          {isTextAnswer ? (
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Your answer</span>
              <input value={text} disabled={revealed} onChange={(e) => setText(e.target.value)}
                inputMode="decimal" placeholder="Type your answer"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
            </label>
          ) : (
            <div className="space-y-2">
              {q.options.map((o) => (
                <button key={o.id} onClick={() => !revealed && setSelected([o.id])}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm min-h-[44px] ${
                    revealed && q.correctOptionIds.includes(o.id) ? "border-[var(--success)] bg-green-50 dark:bg-green-950/30" :
                    revealed && selected.includes(o.id) ? "border-[var(--danger)] bg-red-50 dark:bg-red-950/30" :
                    selected.includes(o.id) ? "border-[var(--primary)] bg-blue-50 dark:bg-blue-950/30" : "border-[var(--border)]"
                  }`}>
                  <span className="font-bold">{o.label}</span><span>{o.text}</span>
                </button>
              ))}
            </div>
          )}
          {q.sourceLabel && <p className="text-[11px] text-[var(--muted)]">Source: {q.sourceLabel}</p>}
          {revealed && (
            <div className="rounded-xl bg-[var(--surface-2)] p-3">
              <p className="text-sm font-semibold">{correct ? "Correct" : "Not correct"}</p>
              <p className="mt-1 text-sm leading-relaxed">{q.explanation}</p>
            </div>
          )}
          {!revealed ? (
            <Button className="w-full" disabled={effectiveSelected.length === 0} onClick={() => { setRevealed(true); void record(); }}>
              Check answer
            </Button>
          ) : (
            <Button className="w-full" onClick={next} disabled={index >= questions.length - 1}>Next question</Button>
          )}
          <p className="text-center text-[11px] text-[var(--muted)]">{index + 1} of {questions.length}</p>
        </Card>
      )}
    </div>
  );
}
