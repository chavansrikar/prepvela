"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { UserCircle2, LogOut } from "lucide-react";
import { api, clearApiCache } from "@/lib/client/api";

export function UserMenu() {
  const [user, setUser] = useState<{ name?: string | null; email?: string | null } | null>(null);
  useEffect(() => {
    api<{ name?: string | null; email?: string | null } | null>("/api/me").then(setUser).catch(() => setUser(null));
  }, []);

  if (!user) {
    return <Link href="/login" className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--muted)] shadow-sm press hover:text-[var(--primary)]">
      <UserCircle2 size={17} /> Sign in
    </Link>;
  }

  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-[100px] truncate text-xs font-semibold sm:block">{user.name ?? user.email}</span>
      <button onClick={() => { clearApiCache(); void signOut({ callbackUrl: "/" }); }} aria-label="Sign out" title="Sign out"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] shadow-sm press hover:text-[var(--danger)]">
        <LogOut size={17} />
      </button>
    </div>
  );
}
