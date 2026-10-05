import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

// ─────────────────────────────────────────────────────────────
// `requireAdmin` wraps an API handler with a 401 check that the
// request comes from an authenticated admin user. We get the
// session via `getServerSession(authOptions)`, check that it has
// a non-null user, and (optionally) check the `role === "admin"`
// claim on the JWT.
//
// The sandbox admin (admin@appleplus.ir) is hardcoded in
// `src/lib/auth-options.ts`; in production, role checks would
// be backed by a User table lookup.
// ─────────────────────────────────────────────────────────────
type AdminHandler<TCtx = unknown> = (
  req: NextRequest,
  ctx: TCtx
) => Promise<Response | NextResponse> | Response | NextResponse;

export function requireAdmin<TCtx = unknown>(
  handler: AdminHandler<TCtx>
): AdminHandler<TCtx> {
  return async (req: NextRequest, ctx: TCtx): Promise<Response | NextResponse> => {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
        return NextResponse.json(
          { error: "unauthorized", message: "Authentication required" },
          { status: 401 }
        );
      }
      const role = (session.user as { role?: string }).role;
      if (role && role !== "admin") {
        return NextResponse.json(
          { error: "forbidden", message: "Admin role required" },
          { status: 403 }
        );
      }
      return handler(req, ctx);
    } catch (err) {
      console.error("[requireAdmin] auth check failed:", err);
      return NextResponse.json(
        { error: "unauthorized", message: "Auth check failed" },
        { status: 401 }
      );
    }
  };
}

// Re-export authOptions for convenience
export { authOptions } from "@/lib/auth-options";

// Helper for usage in other contexts (e.g. server components)
export async function requireSession() {
  return await getServerSession(authOptions);
}
