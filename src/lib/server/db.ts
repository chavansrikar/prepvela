import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

/** Lazy so demo mode works with no DATABASE_URL. */
export function db() {
  if (dbInstance) return dbInstance;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");
  const sql = neon(url);
  dbInstance = drizzle(sql, { schema });
  return dbInstance;
}

export const isProductionData = () => Boolean(process.env.DATABASE_URL) && process.env.NEXT_PUBLIC_DEMO_MODE === "false";
