import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth-options";

// NextAuth route handler — exposes /api/auth/* (signin, signout, session, callback)
// Configured with credentials provider + JWT strategy in src/lib/auth-options.ts
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
