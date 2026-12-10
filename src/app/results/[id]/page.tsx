import Link from "next/link";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { currentUserId } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { fmtDuration, fmtScore } from "@/lib/utils";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getStore().getResult(await currentUserId(), id);
  if (!result) return <Card><CardTitle>Result not found</CardTitle><Link href="/dashboard"><Button className="mt-3">Back</Button></Link></Card>;
  const score = result.score;
  const review = result.review as Array<{
    questionId: string; outcome: string; awarded: number;
    selectedOptionIds: string[]; correctOptionIds: string[];
    stem?: string; explanation?: string; sourceType?: string;
  }>;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Mock test result</p>
        <h1 className="text-2xl font-bold">Your performance</h1>
        <CardMuted className="mt-1">Scored on the server from canonical answers, not the browser.</CardMuted>
      </div>

      <Card>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-5xl font-extrabold tabular">{fmtScore(score.totalScore)}</p>
            <p className="text-sm text-[var(--muted)]">out of {score.maxScore} · {score.accuracy}% accuracy</p>
          </div>
          <Badge tone="success">+{fmtScore(score.positiveMarks)} / −{fmtScore(score.negativeMarks)}</Badge>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
          {[["Correct", score.correct], ["Wrong", score.incorrect], ["Skipped", score.unanswered], ["Time", fmtDuration(score.timeSeconds)]].map(([l, v]) => (
            <div key={String(l)} className="rounded-xl bg-[var(--surface-2)] p-2">
              <p className="font-bold tabular text-sm">{v}</p><p className="text-[var(--muted)]">{l}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Subject breakdown</CardTitle>
        <div className="mt-3 space-y-2">
          {score.bySubject.map((b) => (
            <div key={b.key} className="flex items-center justify-between text-sm">
              <span>{b.label}</span>
              <span className="tabular text-[var(--muted)]">{b.correct}/{b.attempted} · {b.accuracy}% · {fmtScore(b.score)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Question review</CardTitle>
        <div className="mt-3 space-y-3">
          {review.map((p, i) => {
            return (
              <details key={p.questionId} className="rounded-xl border border-[var(--border)] p-3">
                <summary className="cursor-pointer text-sm font-medium">
                  Q{i + 1}. <span className={p.outcome === "correct" ? "text-[var(--success)]" : p.outcome === "incorrect" ? "text-[var(--danger)]" : "text-[var(--muted)]"}>{p.outcome}</span>
                  <span className="float-right tabular text-xs text-[var(--muted)]">{fmtScore(p.awarded)}</span>
                </summary>
                <p className="mt-2 text-sm">{String(p.stem ?? "")}</p>
                <p className="mt-2 text-xs text-[var(--muted)]">Your answer: {p.selectedOptionIds.join(", ") || "—"} · Correct: {p.correctOptionIds.join(", ")}</p>
                <p className="mt-2 text-sm leading-relaxed">{String(p.explanation ?? "")}</p>
                <p className="mt-1 text-[11px] text-[var(--muted)]">{String(p.sourceType ?? "expert sample")} — explanations are PrepVela's own, not official keys</p>
              </details>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/mock"><Button className="w-full">Retake</Button></Link>
        <Link href="/dashboard"><Button variant="outline" className="w-full">Dashboard</Button></Link>
      </div>
      <p className="text-center text-[11px] text-[var(--muted)]">Previous results are preserved when you retake.</p>
    </div>
  );
}
