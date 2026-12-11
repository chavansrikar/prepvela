type Entry = { at: number; value: unknown };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<unknown>>();
const TTL = 30_000;

/**
 * Lightweight client-side cache for GET requests. Avoids re-fetching the same
 * data on every navigation and deduplicates simultaneous requests (e.g. the
 * header and a page both asking for /api/me).
 */
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const method = init?.method ?? "GET";
  if (method === "GET") {
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < TTL) return hit.value as T;
    const inflight = pending.get(url);
    if (inflight) return inflight as Promise<T>;
  }

  const request = (async () => {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body?.error?.message ?? body?.error?.code ?? `Request failed: ${res.status}`);
    const data = body.data as T;
    if (method === "GET") cache.set(url, { at: Date.now(), value: data });
    else cache.clear();
    return data;
  })();

  if (method === "GET") {
    pending.set(url, request);
    request.finally(() => pending.delete(url));
  }
  return request;
}

export function clearApiCache() { cache.clear(); }
