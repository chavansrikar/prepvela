"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, GraduationCap, ClipboardList, BarChart3, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Home", Icon: Home },
  { href: "/courses", label: "Course", Icon: GraduationCap },
  { href: "/practice", label: "Practice", Icon: ClipboardList },
  { href: "/analytics", label: "Analyze", Icon: BarChart3 },
  { href: "/mentor", label: "Mentor", Icon: Bot },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-2xl border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl safe-bottom">
      <div className="grid grid-cols-5">
        {nav.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link key={href} href={href}
              className={cn("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                active ? "text-[var(--primary)]" : "text-[var(--muted)] hover:text-[var(--text)]")}>
              {active && <span className="absolute top-0 h-0.5 w-8 rounded-full gradient-bg" />}
              <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
