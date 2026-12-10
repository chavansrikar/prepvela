import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Mentor() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">AI mentor</p>
        <h1 className="text-2xl font-bold">Personal preparation mentor</h1>
      </div>
      <Card>
        <div className="flex items-center gap-2"><Badge tone="ai">Phase 3</Badge><Badge>Not yet enabled</Badge></div>
        <CardTitle className="mt-3">Grounded, not guessed</CardTitle>
        <CardMuted className="mt-2 leading-relaxed">
          The mentor will answer only from verified syllabus and question content, with citations to chapter and source,
          and will refuse questions outside that corpus. Personal profile fields are minimized before any provider call.
          Generation and chat are deliberately deferred until the validation and RAG pipeline is implemented and tested.
        </CardMuted>
        <div className="mt-4"><Link href="/practice"><Button variant="outline">Practise meanwhile</Button></Link></div>
      </Card>
      <Card>
        <CardTitle>What it will be able to do</CardTitle>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">
          <li>“What should I study today?” using your plan and weak topics</li>
          <li>“Analyse my last five mock tests” with server-calculated data</li>
          <li>“Create 50 Physics questions” through the validated generation queue</li>
          <li>Step-by-step explanations of a question you just attempted</li>
        </ul>
      </Card>
    </div>
  );
}
