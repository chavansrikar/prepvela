import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXAM_CONFIGS } from "@/lib/seed/exams";

const sections = [
  ["Introduction & eligibility", "NTA conducts NEET UG; minimum 17 years by 31 Dec of exam year; no upper age limit; Class 12 with Physics, Chemistry, Biology/Biotechnology and English.", "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf"],
  ["Registration & documents", "Online-only application, OTP verification, three city choices, medium selection, photo/signature/fingerprints, fee payment. 2026 fees: ₹1,700 General, ₹1,600 EWS/OBC, ₹1,000 SC/ST/PwBD.", "https://neet.nta.nic.in/"],
  ["Pattern & marking", "Last formally notified: 180 questions, 720 marks, 3 hours, +4 correct / −1 wrong / 0 blank. 2027 website statement differs — see versions below.", "https://www.nta.gov.in/exams/neet/"],
  ["Admit card & exam day", "Download only from NTA; no duplicate at centre; extensive frisking; barred items include watches, phones, calculators, food and water bottles.", "https://www.nta.gov.in/exams/neet/"],
  ["Answer key & results", "Provisional key → paid challenge window → expert panel → final key before results. No re-evaluation. Score = 4C − 1W.", "https://www.nta.gov.in/how-your-score-is-calculated/"],
  ["Counselling & admission", "MCC handles 15% AIQ and central institutes; states handle 85%; AACCC handles AYUSH central quota. Freeze/Float choices after allotment.", "https://mcc.nic.in/ug-medical-counselling/"],
];

export default function Exams() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Information centre</p>
        <h1 className="text-2xl font-bold">NEET UG</h1>
        <CardMuted className="mt-1">Facts with official citations. Nothing here is inferred from coaching sites.</CardMuted>
      </div>

      <Card>
        <CardTitle>Pattern versions</CardTitle>
        <CardMuted className="mt-1">Conflicting official/government statements are stored as versions. Only the owner activates one.</CardMuted>
        <div className="mt-3 space-y-2">
          {EXAM_CONFIGS.map((c) => (
            <div key={c.versionId} className="rounded-xl border border-[var(--border)] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{c.versionLabel}</p>
                <Badge tone={c.status === "active" ? "success" : c.status === "draft" ? "neutral" : "pyq"}>{c.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">{c.totalQuestions} questions · {c.durationMinutes} min · {c.mode.toUpperCase()} · {c.patternSource}</p>
              {c.notes && <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{c.notes}</p>}
              {c.patternSourceUrl && <a href={c.patternSourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-semibold text-[var(--primary)]">Official source ↗</a>}
            </div>
          ))}
        </div>
      </Card>

      {sections.map(([title, body, url]) => (
        <Card key={title}>
          <CardTitle>{title}</CardTitle>
          <CardMuted className="mt-1 leading-relaxed">{body}</CardMuted>
          <a href={url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--primary)]">Official source ↗</a>
        </Card>
      ))}
    </div>
  );
}
