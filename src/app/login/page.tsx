"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) setError("Invalid email or password");
    else router.push("/dashboard");
  }

  if (demo) {
    return (
      <Card>
        <h1 className="text-xl font-bold">Local demo mode</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Accounts are disabled here. Set NEXT_PUBLIC_DEMO_MODE=false and provide DATABASE_URL + AUTH_SECRET to enable sign-in.</p>
        <Link href="/dashboard" className="mt-4 inline-block"><Button>Continue without signing in</Button></Link>
      </Card>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <div><h1 className="text-2xl font-bold">Welcome back</h1><p className="text-sm text-[var(--muted)]">Sign in to continue your preparation.</p></div>
      <Card className="space-y-3">
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        <label className="block"><span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Password</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" /></label>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </Card>
      <p className="text-center text-sm text-[var(--muted)]">New here? <Link href="/signup" className="font-semibold text-[var(--primary)]">Create account</Link></p>
    </form>
  );
}
