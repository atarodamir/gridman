import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/reviews — list all reviews with product info
export const GET = requireAdmin(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const take = Number(searchParams.get("take") ?? 100);
    const reviews = await db.review.findMany({
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: Math.min(take, 500),
    });
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("[admin/reviews GET]", err);
    return NextResponse.json({ error: "list-failed" }, { status: 500 });
  }
});
