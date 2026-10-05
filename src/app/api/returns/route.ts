import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/returns — list all return requests (admin)
export async function GET() {
  try {
    const returns = await db.returnRequest.findMany({
      orderBy: { createdAt: "desc" },
    });
    // Resolve product names in a second query (the model only has
    // productId, no relation — to stay faithful to the schema spec
    // we don't add a relation here, we just enrich in JS).
    const productIds = returns
      .map((r) => r.productId)
      .filter((id): id is string => Boolean(id));
    const products = productIds.length
      ? await db.product.findMany({
          where: { id: { in: productIds } },
          select: { id: true, name: true, slug: true, images: true },
        })
      : [];
    const productMap = new Map(products.map((p) => [p.id, p]));

    return NextResponse.json({
      returns: returns.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        customerName: r.customerName,
        customerPhone: r.customerPhone,
        productId: r.productId,
        reason: r.reason,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        product: r.productId ? productMap.get(r.productId) ?? null : null,
      })),
    });
  } catch (err) {
    console.error("[returns GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/returns — create a return request
// Body: { orderId?, customerName, customerPhone, productId?, reason }
const postSchema = z.object({
  orderId: z.string().optional(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(7),
  productId: z.string().optional(),
  reason: z.string().min(10).max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", issues: parsed.error.issues },
        { status: 400 }
      );
    }
    const { orderId, customerName, customerPhone, productId, reason } =
      parsed.data;

    // If orderId is provided, validate it exists
    if (orderId) {
      const order = await db.order.findUnique({
        where: { id: orderId },
        select: { id: true },
      });
      if (!order) {
        return NextResponse.json(
          { error: "order-not-found" },
          { status: 404 }
        );
      }
    }

    // If productId is provided, validate it exists
    if (productId) {
      const product = await db.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });
      if (!product) {
        return NextResponse.json(
          { error: "product-not-found" },
          { status: 404 }
        );
      }
    }

    const record = await db.returnRequest.create({
      data: {
        orderId: orderId ?? null,
        customerName,
        customerPhone,
        productId: productId ?? null,
        reason,
        status: "pending",
      },
    });

    return NextResponse.json(
      {
        id: record.id,
        orderId: record.orderId,
        customerName: record.customerName,
        customerPhone: record.customerPhone,
        productId: record.productId,
        reason: record.reason,
        status: record.status,
        createdAt: record.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[returns POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json(
      { error: "create-failed", message },
      { status: 500 }
    );
  }
}
