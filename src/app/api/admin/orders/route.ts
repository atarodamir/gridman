import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/orders — list all orders with their items
export const GET = requireAdmin(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const take = Number(searchParams.get("take") ?? 50);

    const orders = await db.order.findMany({
      where: status ? { status } : undefined,
      include: { items: { include: { product: true } }, user: true },
      orderBy: { createdAt: "desc" },
      take: Math.min(take, 200),
    });
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("[admin/orders GET]", err);
    return NextResponse.json({ error: "list-failed" }, { status: 500 });
  }
});
