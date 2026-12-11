import { auth } from "@/auth";

export const DEMO_USER = "00000000-0000-4000-8000-000000000099";

export class UnauthorizedError extends Error {
  constructor() { super("Authentication required"); this.name = "UnauthorizedError"; }
}

/** Demo mode uses a fixed local identity; production requires an Auth.js session. */
export async function currentUserId(): Promise<string> {
  const session = await auth().catch(() => null);
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || !process.env.DATABASE_URL) {
    return session?.user?.id ?? DEMO_USER;
  }
  if (!session?.user?.id) throw new UnauthorizedError();
  return session.user.id;
}

export async function requireOwner(): Promise<string> {
  const id = await currentUserId();
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "false" || !process.env.DATABASE_URL) return id;
  const session = await auth();
  if (session?.user?.role !== "owner") throw new UnauthorizedError();
  return id;
}
