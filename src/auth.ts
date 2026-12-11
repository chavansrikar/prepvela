import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import { verify } from "argon2";
import { db } from "./lib/server/db";
import { users } from "./lib/server/schema";
import { findDemoUser } from "./lib/server/demo-store";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  // Local demo has no secrets configured; a fixed development secret keeps sign-in usable.
  secret: process.env.AUTH_SECRET ?? "prepvela-local-demo-secret-change-me",
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = String(credentials.email ?? "").trim().toLowerCase();
        const password = String(credentials.password ?? "");
        if (!email || !password) return null;
        const production = Boolean(process.env.DATABASE_URL) && process.env.NEXT_PUBLIC_DEMO_MODE === "false";
        if (!production) {
          const local = await findDemoUser(email);
          if (!local) return null;
          const ok = await verify(local.passwordHash, password).catch(() => false);
          if (!ok) return null;
          return { id: local.id, email: local.email, name: local.fullName, role: local.role };
        }
        const found = await db().select().from(users).where(eq(users.email, email)).limit(1);
        if (!found[0]) return null;
        const valid = await verify(found[0].passwordHash, password).catch(() => false);
        if (!valid) return null;
        return { id: found[0].id, email: found[0].email, name: found[0].fullName ?? undefined, role: found[0].role };
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user?.id) token.sub = user.id;
      if (user && "role" in user) token.role = String(user.role);
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      user: { ...session.user, id: token.sub as string, role: (token.role as string) ?? "student" },
    }),
  },
});
