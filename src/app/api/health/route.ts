import { NextResponse } from "next/server";
import { isProductionData } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const demo = !isProductionData();
  let db = "not_configured";
  if (!demo) {
    try {
      const { neon } = await import("@neondatabase/serverless");
      const sql = neon(process.env.DATABASE_URL!);
      await sql`select 1`;
      db = "ok";
    } catch {
      db = "error";
    }
  }
  return NextResponse.json({
    status: db === "error" ? "degraded" : "ok",
    mode: demo ? "demo" : "production",
    database: db,
    timestamp: new Date().toISOString(),
  }, { status: db === "error" ? 503 : 200 });
}
