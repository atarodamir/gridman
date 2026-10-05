import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/orders/[id]/track — return order + tracking timeline
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { id } = await ctx.params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const timeline = await db.orderTracking.findMany({
      where: { orderId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      order: {
        id: order.id,
        status: order.status,
        total: order.total,
        trackingCode: order.trackingCode,
        address: order.address,
        phone: order.phone,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((it) => ({
          id: it.id,
          quantity: it.quantity,
          price: it.price,
          product: it.product
            ? {
                id: it.product.id,
                name: it.product.name,
                slug: it.product.slug,
                images: it.product.images,
              }
            : null,
        })),
      },
      timeline: timeline.map((t) => ({
        id: t.id,
        status: t.status,
        note: t.note,
        location: t.location,
        createdAt: t.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[orders/track GET]", err);
    const message = err instanceof Error ? err.message : "fetch-failed";
    return NextResponse.json(
      { error: "fetch-failed", message },
      { status: 500 }
    );
  }
}
