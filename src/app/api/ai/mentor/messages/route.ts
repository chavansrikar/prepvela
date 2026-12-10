import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { currentUserId, UnauthorizedError } from "@/lib/server/auth-helpers";
import { getStore } from "@/lib/server/store";
import { mentorAnswer } from "@/lib/ai/rag";
import { rateLimit } from "@/lib/server/rate-limit";
import { ACTIVE_EXAM_CONFIG } from "@/lib/seed/exams";

const schema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(3).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await currentUserId();
    if (!rateLimit(`mentor:${userId}`, 60, 60 * 60 * 1000)) {
      return NextResponse.json({ error: { code: "RATE_LIMITED" } }, { status: 429 });
    }
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION_ERROR" } }, { status: 400 });
    const store = getStore();
    let conversationId = parsed.data.conversationId;
    if (!conversationId) {
      const convo = await store.createConversation(userId, ACTIVE_EXAM_CONFIG.examId, parsed.data.message.slice(0, 40));
      conversationId = String(convo.id);
    }
    const stats = await store.getStats(userId) as { bySubject?: Array<{ label: string; accuracy: number }> };
    const weak = (stats.bySubject ?? []).filter((s) => s.accuracy < 70).map((s) => s.label);
    const answer = await mentorAnswer(parsed.data.message, weak);
    await store.appendMessage(userId, conversationId, { role: "user", content: parsed.data.message, contextRefs: [] });
    await store.appendMessage(userId, conversationId, { role: "assistant", content: answer.answer, contextRefs: answer.citations });
    return NextResponse.json({ data: { conversationId, ...answer } }, { status: 201 });
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    throw e;
  }
}
