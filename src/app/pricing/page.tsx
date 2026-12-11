import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const tiers = [
  { name: "Free", price: "₹0", body: "Syllabus, topic practice, basic analytics and the official paper archive.", features: ["Structured course navigation", "Topic-wise practice", "Attempt history & accuracy", "Past paper links"] },
  { name: "Core", price: "₹799/yr", body: "Everything in Free, plus full mocks, mistake revision and streaks.", features: ["Full-length CBT mocks", "Detailed result analytics", "Incorrect-question practice", "Study planner"], featured: true },
  { name: "Pro", price: "₹1,499/yr", body: "Grounded AI mentor, validated question generation and revision scheduling.", features: ["AI mentor with citations", "AI question lab", "Personalised recommendations", "Priority support"] },
];

export default function Pricing() {
  return (
    <div className="space-y-5 fade-in">
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">Transparent pricing</p>
        <h1 className="mt-1 text-2xl font-extrabold">One platform. Every exam.</h1>
        <p className="mt-1 text-xs text-[var(--muted)]">No EMIs, no scholarship theatre, cancel any time.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {tiers.map((t) => (
          <Card key={t.name} className={`space-y-3 ${t.featured ? "border-[var(--primary)] shadow-lg" : ""}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{t.name}</h2>
              {t.featured && <Badge tone="expert"><Sparkles size={11} /> Popular</Badge>}
            </div>
            <p className="tabular text-3xl font-extrabold">{t.price}</p>
            <p className="text-xs text-[var(--muted)]">{t.body}</p>
            <ul className="space-y-2">
              {t.features.map((f) => <li key={f} className="flex items-start gap-2 text-xs"><Check size={14} className="mt-0.5 shrink-0 text-[var(--success)]" />{f}</li>)}
            </ul>
            <Link href="/signup"><Button className="w-full" variant={t.featured ? "default" : "outline"}>Get started</Button></Link>
          </Card>
        ))}
      </div>
      <p className="text-center text-[11px] text-[var(--muted)]">Billing is not connected in this build. Prices are published for transparency and will be enforced after payment integration.</p>
    </div>
  );
}
