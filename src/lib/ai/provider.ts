/**
 * Provider-independent LLM adapter. Uses an OpenAI-compatible chat completions
 * endpoint when AI_API_KEY is configured. Otherwise returns mode:"offline" so
 * callers can fall back to deterministic, clearly-labelled content — never to
 * fabricated PYQs or an unlabelled "AI" answer.
 */
export interface ChatMessage { role: "system" | "user" | "assistant"; content: string }

export interface CompletionResult {
  text: string | null;
  mode: "provider" | "offline";
  model?: string;
  error?: string;
}

export function aiConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

export async function complete(messages: ChatMessage[], opts?: { json?: boolean; maxTokens?: number }): Promise<CompletionResult> {
  const key = process.env.AI_API_KEY;
  if (!key) return { text: null, mode: "offline", error: "AI_API_KEY is not configured" };
  const base = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL ?? "gpt-4o-mini";
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: opts?.maxTokens ?? 1200,
        ...(opts?.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return { text: null, mode: "provider", model, error: `Provider returned ${res.status}` };
    const body = await res.json();
    return { text: body?.choices?.[0]?.message?.content ?? null, mode: "provider", model };
  } catch (e) {
    return { text: null, mode: "provider", model, error: e instanceof Error ? e.message : "Provider request failed" };
  }
}
