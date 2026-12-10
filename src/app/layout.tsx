import type { Metadata, Viewport } from "next";
import "./globals.css";
import Link from "next/link";
import { Home, BookOpen, ClipboardList, BarChart3, Bot } from "lucide-react";

export const metadata: Metadata = {
  title: "PrepVela — One journey. Every exam.",
  description: "A universal, AI-powered examination preparation ecosystem. NEET UG first.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

const nav = [
  { href: "/dashboard", label: "Home", Icon: Home },
  { href: "/syllabus", label: "Syllabus", Icon: BookOpen },
  { href: "/practice", label: "Practice", Icon: ClipboardList },
  { href: "/analytics", label: "Analyze", Icon: BarChart3 },
  { href: "/mentor", label: "Mentor", Icon: Bot },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto min-h-dvh w-full max-w-2xl">
          <main className="px-4 pb-24 pt-5">{children}</main>
          <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-2xl border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur safe-bottom">
            <div className="grid grid-cols-5">
              {nav.map(({ href, label, Icon }) => (
                <Link key={href} href={href} className="flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--primary)]">
                  <Icon size={20} strokeWidth={1.8} />
                  {label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </body>
    </html>
  );
}
