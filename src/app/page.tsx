import Link from "next/link";
import { ArrowRight, ShieldCheck, Timer, Compass, Sparkles, BookOpenCheck, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

const journey = [
  { icon: Compass, title: "Pick your exam", body: "Your profile and progress stay separate for every exam you choose." },
  { icon: BookOpenCheck, title: "Study with sources", body: "Syllabus units and questions carry official references you can open." },
  { icon: Timer, title: "Practise like it's real", body: "A calm, reliable CBT with palette, timers and saved answers." },
  { icon: Target, title: "Grow with feedback", body: "Honest accuracy, mistakes and streaks — no vanity metrics." },
];

export default function Home() {
  return (
    <div className="space-y-8 fade-in">
      <section className="relative overflow-hidden rounded-3xl gradient-bg px-5 py-8 text-white shadow-lg">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur">
            <Sparkles size={13} /> NEET UG first · built for every exam
          </span>
          <h1 className="mt-4 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight">
            One journey.<br />Every exam.
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/85">
            A preparation space that respects your time — verified material, realistic mock tests and progress you can actually trust.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link href="/onboarding" className="flex-1">
              <Button size="lg" className="w-full bg-white text-[var(--primary)] hover:bg-white/90 press">Start my journey <ArrowRight size={17} /></Button>
            </Link>
            <Link href="/mock" className="flex-1">
              <Button size="lg" variant="outline" className="w-full border-white/40 bg-white/10 text-white hover:bg-white/20 press">Try a mock test</Button>
            </Link>
          </div>
          <Link href="/pricing" className="mt-3 inline-block text-xs font-bold text-white/90 underline">See transparent pricing →</Link>
        </div>
      </section>

      <section>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">Your path, step by step</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {journey.map(({ icon: Icon, title, body }, i) => (
            <div key={title} className="card-hover rise-in rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}><Icon size={18} /></span>
              <p className="mt-3 text-sm font-bold">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-[var(--success)]" />
          <p className="text-sm font-bold">Built on trust, not hype</p></div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--muted)]">
          <li>• Generated questions are clearly labelled and never sold as official papers.</li>
          <li>• Streaks count real practice, never logins or page visits.</li>
          <li>• Results are calculated on the server from canonical answers.</li>
        </ul>
      </section>

      <p className="text-center text-[11px] text-[var(--muted)]">
        Local demo build · sample questions are expert-authored, not previous-year papers.
      </p>
    </div>
  );
}
