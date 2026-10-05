import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateSchema = z.object({
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  total: z.number().int().min(0).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/admin/orders/[id] — update order status / fields
export const PUT = requireAdmin<Ctx>(async (req: NextRequest, ctx: Ctx) => {
  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await db.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const order = await db.order.update({
      where: { id },
      data: parsed.data,
      include: { items: { include: { product: true } }, user: true },
    });
    return NextResponse.json({ order });
  } catch (err) {
    console.error("[admin/orders PUT]", err);
    const message = err instanceof Error ? err.message : "update-failed";
    return NextResponse.json({ error: "update-failed", message }, { status: 500 });
  }
});

// GET /api/admin/orders/[id] — fetch a single order with items
export const GET = requireAdmin<Ctx>(async (_req: NextRequest, ctx: Ctx) => {
  try {
    const { id } = await ctx.params;
    const order = await db.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, user: true },
    });
    if (!order) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    console.error("[admin/orders GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
});
