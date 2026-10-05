import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/price-alerts?email=x — return alerts for that email
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = (searchParams.get("email") ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "missing-email" }, { status: 400 });
    }
    const alerts = await db.priceAlert.findMany({
      where: { email },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            price: true,
            discountPrice: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      alerts: alerts.map((a) => ({
        id: a.id,
        email: a.email,
        productId: a.productId,
        targetPrice: a.targetPrice,
        notified: a.notified,
        createdAt: a.createdAt.toISOString(),
        product: a.product,
      })),
    });
  } catch (err) {
    console.error("[price-alerts GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/price-alerts — create a price-drop alert
// Body: { email, productId, targetPrice }
const postSchema = z.object({
  email: z.string().email(),
  productId: z.string().min(1),
  targetPrice: z.number().int().min(1),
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
    const email = parsed.data.email.toLowerCase();
    const { productId, targetPrice } = parsed.data;

    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, price: true, discountPrice: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: "product-not-found" },
        { status: 404 }
      );
    }

    // Prevent duplicate (same email + product): if an active alert
    // already exists for the same email+product, just update the
    // targetPrice and reset notified=false instead of creating a
    // second record.
    const existing = await db.priceAlert.findFirst({
      where: { email, productId },
    });

    let record;
    if (existing) {
      record = await db.priceAlert.update({
        where: { id: existing.id },
        data: { targetPrice, notified: false },
      });
    } else {
      record = await db.priceAlert.create({
        data: { email, productId, targetPrice },
      });
    }

    return NextResponse.json(
      {
        id: record.id,
        email: record.email,
        productId: record.productId,
        targetPrice: record.targetPrice,
        notified: record.notified,
        createdAt: record.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[price-alerts POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json(
      { error: "create-failed", message },
      { status: 500 }
    );
  }
}
