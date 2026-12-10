"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, Monitor } from "lucide-react";

const modes = ["light", "dark", "system"] as const;
type Mode = (typeof modes)[number];

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");
  useEffect(() => {
    const saved = (localStorage.getItem("prepvela-theme") as Mode) ?? "system";
    setMode(saved);
    apply(saved);
  }, []);
  function apply(m: Mode) {
    const dark = m === "dark" || (m === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
  function cycle() {
    const next = modes[(modes.indexOf(mode) + 1) % modes.length];
    setMode(next); localStorage.setItem("prepvela-theme", next); apply(next);
  }
  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;
  return (
    <button onClick={cycle} aria-label={`Theme: ${mode}. Tap to change.`} title={`Theme: ${mode}`}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] shadow-sm press transition hover:text-[var(--primary)]">
      <Icon size={18} />
    </button>
  );
}
