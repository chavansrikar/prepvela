"use client";

import { useEffect, useState } from "react";
import { Check, X, Lightbulb, ArrowRight, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, SectionHeader } from "@/components/ui/display";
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
        questionId: q.id, selected: effectiveSelected, correct,
        timeSpentMs: Math.min(Date.now() - startedAt, 600000), source: "topic_practice",
      }] }),
    }).catch(() => {});
  }

  function next() { setIndex((i) => i + 1); setSelected([]); setText(""); setRevealed(false); }

  const subjects = [...new Set(questions.map((item) => item.subjectId))];

  return (
    <div className="space-y-4 fade-in">
      <SectionHeader eyebrow="Deliberate practice" title="One question at a time" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={subject === "" ? "default" : "outline"} onClick={() => setSubject("")}>All subjects</Button>
        {subjects.map((s) => (
          <Button key={s} size="sm" variant={subject === s ? "default" : "outline"} onClick={() => setSubject(s)}>
            {questions.find((item) => item.subjectId === s)?.subjectName}
          </Button>
        ))}
      </div>

      {!q && <EmptyState icon={<BookOpen size={22} />} title="No questions here yet" body="Try another subject or come back once content is published." />}
      {q && (
        <>
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-[var(--muted)]">
              <span>Question {index + 1} of {questions.length}</span>
              <span>{Math.round(((index + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
              <div className="h-full rounded-full gradient-bg transition-all duration-500" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
            </div>
          </div>

          <Card className="rise-in space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={q.sourceType === "official_pyq" ? "pyq" : q.sourceType === "ai_generated" ? "ai" : "expert"}>
                {q.sourceType === "official_pyq" ? "Official PYQ" : q.sourceType === "ai_generated" ? "AI generated" : "Expert sample"}
              </Badge>
              <Badge>{q.difficulty}</Badge>
              <span className="text-xs text-[var(--muted)]">{q.subjectName} · {q.chapterName}</span>
            </div>
            <p className="text-base font-medium leading-relaxed">{q.stem}</p>

            {isTextAnswer ? (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Write your answer</span>
                <input value={text} disabled={revealed} onChange={(e) => setText(e.target.value)} inputMode="decimal"
                  placeholder="Your answer" className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none" />
              </label>
            ) : (
              <div className="space-y-2">
                {q.options.map((o) => {
                  const isRight = revealed && q.correctOptionIds.includes(o.id);
                  const isWrongPick = revealed && selected.includes(o.id) && !isRight;
                  const isPicked = selected.includes(o.id) && !revealed;
                  return (
                    <button key={o.id} disabled={revealed} onClick={() => setSelected([o.id])}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm min-h-[48px] transition-all press ${
                        isRight ? "border-[var(--success)] bg-[var(--success-soft)]" :
                        isWrongPick ? "border-[var(--danger)] bg-[var(--danger-soft)]" :
                        isPicked ? "border-[var(--primary)] bg-[var(--primary-soft)] shadow-sm" : "border-[var(--border)] hover:border-[var(--ring)]"
                      }`}>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        isRight ? "bg-[var(--success)] text-white" : isWrongPick ? "bg-[var(--danger)] text-white" :
                        isPicked ? "bg-[var(--primary)] text-white" : "bg-[var(--surface-3)] text-[var(--muted)]"}`}>
                        {isRight ? <Check size={15} /> : isWrongPick ? <X size={15} /> : o.label}
                      </span>
                      <span>{o.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {q.sourceLabel && <p className="text-[11px] text-[var(--muted)]">Source: {q.sourceLabel}</p>}

            {revealed && (
              <div className={`rounded-2xl p-4 ${correct ? "bg-[var(--success-soft)]" : "bg-[var(--warning-soft)]"}`}>
                <p className="flex items-center gap-2 text-sm font-bold">
                  {correct ? <><Check size={16} /> Nicely done</> : <><Lightbulb size={16} /> Good try — here's the idea</>}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{q.explanation}</p>
                {!isTextAnswer && !correct && <p className="mt-2 text-xs font-semibold">Correct answer: {q.correctOptionIds.join(", ")}</p>}
                {isTextAnswer && !correct && <p className="mt-2 text-xs font-semibold">Correct answer: {q.answerText}</p>}
              </div>
            )}

            {!revealed ? (
              <Button className="w-full press" disabled={effectiveSelected.length === 0} onClick={() => { setRevealed(true); void record(); }}>
                Check answer
              </Button>
            ) : (
              <Button className="w-full press" onClick={next} disabled={index >= questions.length - 1}>
                Next question <ArrowRight size={16} />
              </Button>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
