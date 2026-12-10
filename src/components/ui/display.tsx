import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ProgressRing({ value, size = 72, label, tone = "primary" }: {
  value: number; size?: number; label?: string; tone?: "primary" | "success" | "accent";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = tone === "success" ? "var(--success)" : tone === "accent" ? "var(--accent)" : "var(--primary)";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped / 100)}
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      <div className="absolute text-center">
        <p className="tabular text-lg font-extrabold leading-none">{Math.round(clamped)}<span className="text-xs">%</span></p>
        {label && <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</p>}
      </div>
    </div>
  );
}

export function SectionHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">{eyebrow}</p>}
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon, label, value, sub, tone = "primary" }: {
  icon: ReactNode; label: string; value: string; sub?: string;
  tone?: "primary" | "success" | "accent" | "warning";
}) {
  const bg = tone === "success" ? "var(--success-soft)" : tone === "accent" ? "var(--accent-soft)" : tone === "warning" ? "var(--warning-soft)" : "var(--primary-soft)";
  const fg = tone === "success" ? "var(--success)" : tone === "accent" ? "var(--accent)" : tone === "warning" ? "var(--warning)" : "var(--primary)";
  return (
    <div className="card-hover rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: bg, color: fg }}>{icon}</span>
        <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">{label}</span>
      </div>
      <p className="tabular mt-2 text-2xl font-extrabold leading-none">{value}</p>
      {sub && <p className="mt-1 text-[11px] text-[var(--muted)]">{sub}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>{icon}</span>
      <p className="font-semibold">{title}</p>
      <p className={cn("max-w-xs text-xs leading-relaxed text-[var(--muted)]")}>{body}</p>
    </div>
  );
}
