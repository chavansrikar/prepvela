"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/client/api";
import type { StudentProfile } from "@/lib/types";

export default function Onboarding() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fullName: "", email: "", preferredLanguage: "en", country: "IN", state: "",
    timeZone: "Asia/Kolkata", currentLevel: "Class 12", classYear: "2026-27", stream: "Science",
    preparationMode: "self-study", targetYear: "2027", dailyQuestionTarget: "20", dailyStudyMinutes: "60",
  });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api<StudentProfile>("/api/profile", { method: "POST", body: JSON.stringify(form) });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  const fields: Array<[keyof typeof form, string, string?]> = [
    ["fullName", "Full name"], ["email", "Email", "email"], ["state", "State (optional)"],
    ["timeZone", "Time zone"], ["currentLevel", "Current level"], ["classYear", "Class / year"],
    ["stream", "Stream"], ["preparationMode", "Preparation mode"], ["targetYear", "Target exam year", "number"],
    ["dailyQuestionTarget", "Daily question target", "number"], ["dailyStudyMinutes", "Daily study minutes", "number"],
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Your preparation profile</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Only what you need. Target exam: NEET UG.</p>
      </div>
      <Card className="space-y-3">
        {fields.map(([key, label, type]) => (
          <label key={key} className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">{label}</span>
            <input
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
              type={type ?? "text"}
              required={["fullName", "email", "targetYear"].includes(key)}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
            />
          </label>
        ))}
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">Preferred language</span>
          <select className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
            value={form.preferredLanguage} onChange={(e) => set("preferredLanguage", e.target.value)}>
            <option value="en">English</option><option value="hi">Hindi</option>
          </select>
        </label>
      </Card>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={saving}>
        {saving ? "Saving…" : "Save and continue"}
      </Button>
    </form>
  );
}
