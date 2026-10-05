import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// ─────────────────────────────────────────────────────────────
// Sandbox admin credentials (HARDCODED on purpose)
// DO NOT store secrets in plain text in production — use a hashed
// password (bcrypt/argon2) and a User table lookup. This file is
// the sandbox admin bootstrap only.
// ─────────────────────────────────────────────────────────────
const ADMIN_EMAIL = "admin@appleplus.ir";
const ADMIN_PASSWORD = "appleplus1404";

if (!process.env.NEXTAUTH_SECRET) {
  // Fall back to a deterministic sandbox secret so the dev server
  // doesn't crash when the env var is missing.
  process.env.NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || "appleplus-sandbox-secret-1404";
}

export const authOptions: NextAuthOptions = {
  // Secret is read from process.env.NEXTAUTH_SECRET by next-auth;
  // we ensure a fallback above so the JWT is always signed.
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  jwt: {
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        if (
          credentials.email === ADMIN_EMAIL &&
          credentials.password === ADMIN_PASSWORD
        ) {
          return {
            id: "admin-1",
            email: ADMIN_EMAIL,
            name: "Admin ApplePlus",
            role: "admin",
          } as {
            id: string;
            email: string;
            name: string;
            role: string;
          };
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "customer";
        token.email = user.email ?? token.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
        session.user.email = token.email as string;
      }
      return session;
    },
  },
};

// Module-level augmentation for next-auth types so we can carry
// `role` through the JWT and Session. Declared locally to keep
// this sandbox self-contained.
declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
  }
}
