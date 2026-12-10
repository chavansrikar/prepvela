import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="space-y-6">
      <header className="pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)]">PrepVela</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">One journey. Every exam.</h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Verified content, realistic computer-based practice and an honest record of your preparation.
          NEET UG first — built to grow with you.
        </p>
      </header>
      <div className="flex flex-col gap-3">
        <Link href="/onboarding"><Button size="lg" className="w-full">Create my profile</Button></Link>
        <Link href="/mock"><Button variant="outline" size="lg" className="w-full">Try a mock test</Button></Link>
      </div>
      <div className="grid gap-3">
        {[
          ["Verified by source", "Every question carries provenance. Generated practice is never labelled as an official paper."],
          ["CBT you can trust", "Answers save locally, survive interruptions, and are scored authoritatively on the server."],
          ["One identity, many exams", "Progress and analytics stay separate for each examination you prepare for."],
        ].map(([title, body]) => (
          <Card key={title}>
            <CardTitle>{title}</CardTitle>
            <CardMuted className="mt-1">{body}</CardMuted>
          </Card>
        ))}
      </div>
      <p className="text-center text-[11px] text-[var(--muted)]">
        Local demo build · sample questions are expert-authored, not previous-year papers.
      </p>
    </div>
  );
}
