import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "pyq" | "ai" | "expert" | "success" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-[var(--surface-2)] text-[var(--muted)]",
  pyq: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  ai: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  expert: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  success: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  danger: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
