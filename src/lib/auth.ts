import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { env } from "./env";
import { NextResponse } from "next/server";

export const authConfig: NextAuthConfig = {
  providers: [
    Google,
    Credentials({
      name: "Email",
      credentials: { email: { label: "Email", type: "email" } },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        if (!email) return null;
        const allowed = env.ADMIN_EMAILS.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
        return allowed.includes(email) ? { id: email, email, role: "ADMIN" } : null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile, user }) {
      const email = String(token.email ?? user?.email ?? "").toLowerCase();
      token.role = env.ADMIN_EMAILS.split(",").map((value) => value.trim().toLowerCase()).includes(email) ? "ADMIN" : "CUSTOMER";
      void account;
      void profile;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.role = token.role as "ADMIN" | "CUSTOMER";
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export async function requireAdmin() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}
