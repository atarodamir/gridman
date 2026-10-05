import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/stock-alerts?email=x — return alerts for that email
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = (searchParams.get("email") ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "missing-email" }, { status: 400 });
    }
    const alerts = await db.stockAlert.findMany({
      where: { email },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            stock: true,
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
        notified: a.notified,
        createdAt: a.createdAt.toISOString(),
        product: a.product,
      })),
    });
  } catch (err) {
    console.error("[stock-alerts GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/stock-alerts — create a back-in-stock alert
// Body: { email, productId }
const postSchema = z.object({
  email: z.string().email(),
  productId: z.string().min(1),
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
    const { productId } = parsed.data;

    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stock: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: "product-not-found" },
        { status: 404 }
      );
    }

    // Prevent duplicates: if an alert already exists for the same
    // email+product, return the existing one (idempotent) instead
    // of creating a second record.
    const existing = await db.stockAlert.findFirst({
      where: { email, productId },
    });
    if (existing) {
      return NextResponse.json(
        {
          id: existing.id,
          email: existing.email,
          productId: existing.productId,
          notified: existing.notified,
          createdAt: existing.createdAt.toISOString(),
          alreadyExisted: true,
        },
        { status: 200 }
      );
    }

    const record = await db.stockAlert.create({
      data: { email, productId },
    });

    return NextResponse.json(
      {
        id: record.id,
        email: record.email,
        productId: record.productId,
        notified: record.notified,
        createdAt: record.createdAt.toISOString(),
        alreadyExisted: false,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[stock-alerts POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json(
      { error: "create-failed", message },
      { status: 500 }
    );
  }
}
