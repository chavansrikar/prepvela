import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "argon2";
import { eq } from "drizzle-orm";
import { db, isProductionData } from "@/lib/server/db";
import { auditLogs, users } from "@/lib/server/schema";
import { createDemoUser } from "@/lib/server/demo-store";
import { rateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email().max(200),
  password: z.string().min(10).max(128),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`signup:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: { code: "RATE_LIMITED" } }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", details: parsed.error.issues } }, { status: 400 });
  }
  const email = parsed.data.email.toLowerCase();
  const passwordHash = await hash(parsed.data.password, { type: 2, memoryCost: 19456, timeCost: 2 });

  if (!isProductionData()) {
    const created = await createDemoUser(email, passwordHash, parsed.data.fullName);
    if (!created) return NextResponse.json({ error: { code: "EMAIL_EXISTS" } }, { status: 409 });
    return NextResponse.json({ data: { id: created.id, email: created.email, mode: "demo" } }, { status: 201 });
  }

  const [created] = await db().insert(users).values({
    email, passwordHash, fullName: parsed.data.fullName,
  }).onConflictDoNothing().returning();
  if (!created) {
    const existing = await db().select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing[0]) return NextResponse.json({ error: { code: "EMAIL_EXISTS" } }, { status: 409 });
    return NextResponse.json({ error: { code: "SIGNUP_FAILED" } }, { status: 500 });
  }
  await db().insert(auditLogs).values({ actorId: created.id, action: "user.signup", entityType: "users", entityId: created.id });
  return NextResponse.json({ data: { id: created.id, email: created.email, mode: "production" } }, { status: 201 });
}
