"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      setError(body?.error?.message ?? body?.error?.code ?? "Could not create account");
      return;
    }
    await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setBusy(false);
    router.push("/onboarding");
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <div><h1 className="text-2xl font-bold">Create account</h1><p className="text-sm text-[var(--muted)]">One identity for every exam you prepare for.</p></div>
      <Card className="space-y-3">
        {(["fullName", "email", "password"] as const).map((k) => (
          <label key={k} className="block">
            <span className="mb-1 block text-xs font-semibold capitalize text-[var(--muted)]">{k === "fullName" ? "Full name" : k}</span>
            <input type={k === "email" ? "email" : k === "password" ? "password" : "text"} required minLength={k === "password" ? 10 : undefined}
              value={form[k]} onChange={(e) => set(k, e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
          </label>
        ))}
        <p className="text-[11px] text-[var(--muted)]">Password must be at least 10 characters. Hashed with Argon2id.</p>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
      </Card>
      <p className="text-center text-sm text-[var(--muted)]">Already have an account? <Link href="/login" className="font-semibold text-[var(--primary)]">Sign in</Link></p>
    </form>
  );
}
