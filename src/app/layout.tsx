import type { Metadata, Viewport } from "next";
import "./globals.css";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BottomNav } from "@/components/bottom-nav";
import { UserMenu } from "@/components/user-menu";

export const metadata: Metadata = {
  title: "PrepVela — One journey. Every exam.",
  description: "Verified content, realistic computer-based practice and an honest record of your preparation. NEET UG first.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#4f46e5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="mx-auto min-h-dvh w-full max-w-2xl">
          <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 backdrop-blur-xl bg-[var(--surface-2)]/80">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg text-white shadow-sm">
                <Sparkles size={18} />
              </span>
              <span className="text-base font-extrabold tracking-tight">PrepVela</span>
            </Link>
            <div className="flex items-center gap-2">
              <UserMenu />
              <ThemeToggle />
            </div>
          </header>
          <main className="px-4 pb-28 pt-2">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
