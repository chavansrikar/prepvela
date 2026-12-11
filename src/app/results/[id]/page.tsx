import Link from "next/link";
import { Trophy, Check, X, Clock3, TrendingUp, Sparkles, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressRing, SectionHeader } from "@/components/ui/display";
import { currentUserId } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { fmtDuration, fmtScore } from "@/lib/utils";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getStore().getResult(await currentUserId(), id);
  if (!result) return <Card><SectionHeader title="Result not found" /><Link href="/dashboard"><Button className="mt-3">Back to dashboard</Button></Link></Card>;
  const score = result.score;
  const review = result.review as Array<{
    questionId: string; outcome: string; awarded: number;
    selectedOptionIds: string[]; correctOptionIds: string[];
    stem?: string; explanation?: string; sourceType?: string; answerText?: string;
  }>;
  const great = score.accuracy >= 80;

  return (
    <div className="space-y-5 fade-in">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)]"><ArrowLeft size={14} /> Back</Link>

      <section className="relative overflow-hidden rounded-3xl gradient-bg p-5 text-white shadow-lg">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold text-white/90">
              <Trophy size={16} className={great ? "celebrate" : ""} /> {great ? "Strong performance" : "Every attempt teaches you something"}
            </p>
            <p className="tabular mt-3 text-5xl font-extrabold leading-none">{fmtScore(score.totalScore)}</p>
            <p className="mt-1 text-sm text-white/80">out of {score.maxScore} marks</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-2 backdrop-blur"><ProgressRing value={score.accuracy} size={86} label="accuracy" /></div>
        </div>
      </section>

      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          ["Correct", score.correct, <Check size={15} key="c" />, "success"],
          ["Wrong", score.incorrect, <X size={15} key="w" />, "danger"],
          ["Skipped", score.unanswered, <Sparkles size={15} key="s" />, "accent"],
          ["Time", fmtDuration(score.timeSeconds), <Clock3 size={15} key="t" />, "primary"],
        ].map(([label, value, icon, tone]) => (
          <Card key={String(label)} className="p-3">
            <div className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg ${tone === "success" ? "bg-[var(--success-soft)] text-[var(--success)]" : tone === "danger" ? "bg-[var(--danger-soft)] text-[var(--danger)]" : tone === "accent" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--primary-soft)] text-[var(--primary)]"}`}>{icon}</div>
            <p className="tabular mt-2 text-lg font-extrabold">{value}</p>
            <p className="text-[10px] text-[var(--muted)]">{label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHeader eyebrow="Marks" title="Where it came from" action={<Badge tone="success">+{fmtScore(score.positiveMarks)}</Badge>} />
        <div className="space-y-2">
          {score.bySubject.map((b) => (
            <div key={b.key}>
              <div className="flex justify-between text-sm"><span className="font-medium">{b.label}</span>
                <span className="tabular text-xs text-[var(--muted)]">{b.correct}/{b.attempted} · {b.accuracy}% · {fmtScore(b.score)}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
                <div className="h-full rounded-full gradient-bg" style={{ width: `${b.maxScore ? (b.score / b.maxScore) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 text-xs text-[var(--muted)]"><TrendingUp size={14} /> Negative marks: {fmtScore(score.negativeMarks)}. Previous results stay saved when you retake.</p>
      </Card>

      <Card>
        <SectionHeader eyebrow="Learn" title="Question by question" />
        <div className="space-y-2">
          {review.map((p, i) => (
            <details key={p.questionId} className="group rounded-2xl border border-[var(--border)] p-3 open:border-[var(--ring)]">
              <summary className="flex cursor-pointer items-center justify-between text-sm font-medium">
                <span className="flex items-center gap-2">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${p.outcome === "correct" ? "bg-[var(--success-soft)] text-[var(--success)]" : p.outcome === "incorrect" ? "bg-[var(--danger-soft)] text-[var(--danger)]" : "bg-[var(--surface-3)] text-[var(--muted)]"}`}>{i + 1}</span>
                  {p.outcome}
                </span>
                <span className="tabular text-xs text-[var(--muted)]">{fmtScore(p.awarded)}</span>
              </summary>
              <div className="mt-3 space-y-2">
                <p className="text-sm leading-relaxed">{String(p.stem ?? "")}</p>
                <p className="text-xs text-[var(--muted)]">Your answer: {p.selectedOptionIds.join(", ") || "—"} · Correct: {p.correctOptionIds.join(", ") || String(p.answerText ?? "—")}</p>
                <p className="rounded-xl bg-[var(--surface-2)] p-3 text-sm leading-relaxed">{String(p.explanation ?? "")}</p>
                <p className="text-[11px] text-[var(--muted)]">{String(p.sourceType ?? "expert sample")} — explanations are PrepVela's own, not official keys</p>
              </div>
            </details>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/mock"><Button className="w-full press">Retake</Button></Link>
        <Link href="/dashboard"><Button variant="outline" className="w-full press">Dashboard</Button></Link>
      </div>
    </div>
  );
}
