"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardMuted } from "@/components/ui/card";
import { api } from "@/lib/client/api";

interface Message { role: string; content: string; contextRefs?: string[] }
interface Reply { conversationId: string; answer: string; citations: string[]; mode: string; refused: boolean }

const prompts = [
  "What should I study today?",
  "Which Biology chapters are weak?",
  "Explain friction with an example",
];

export default function Mentor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(text: string) {
    if (!text.trim() || busy) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput(""); setBusy(true);
    try {
      const reply = await api<Reply>("/api/ai/mentor/messages", {
        method: "POST", body: JSON.stringify({ message: text, conversationId }),
      });
      setConversationId(reply.conversationId);
      setMessages((m) => [...m, { role: "assistant", content: reply.answer, contextRefs: reply.citations }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: e instanceof Error ? e.message : "Request failed" }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">AI mentor</p>
        <h1 className="text-2xl font-bold">Grounded preparation mentor</h1>
        <CardMuted className="mt-1">Answers only from verified syllabus and question content. Refuses outside its corpus.</CardMuted>
      </div>

      <Card className="space-y-3">
        <div className="max-h-[50vh] space-y-3 overflow-y-auto">
          {messages.length === 0 && <CardMuted>Ask a question to begin.</CardMuted>}
          {messages.map((m, i) => (
            <div key={i} className={`rounded-xl p-3 text-sm ${m.role === "user" ? "bg-[var(--primary)] text-white" : "bg-[var(--surface-2)]"}`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.contextRefs && m.contextRefs.length > 0 && (
                <div className="mt-2 border-t border-[var(--border)] pt-2 text-[11px] opacity-80">
                  Sources: {m.contextRefs.map((c, j) => <span key={j} className="block">[{j + 1}] {c}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {prompts.map((p) => <Button key={p} size="sm" variant="outline" onClick={() => void ask(p)}>{p}</Button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void ask(input); }} className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a chapter or topic"
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
          <Button type="submit" disabled={busy}>{busy ? "…" : "Ask"}</Button>
        </form>
      </Card>
    </div>
  );
}
