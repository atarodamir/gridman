import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateSchema = z.object({
  verified: z.boolean().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(5).optional(),
  author: z.string().min(2).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/admin/reviews/[id] — toggle verified (and optionally other fields)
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

    const existing = await db.review.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const review = await db.review.update({
      where: { id },
      data: parsed.data,
      include: { product: { select: { id: true, name: true, slug: true } } },
    });

    // If verified or rating changed, recompute aggregate rating on product
    if (parsed.data.verified !== undefined || parsed.data.rating !== undefined) {
      const agg = await db.review.aggregate({
        where: { productId: existing.productId },
        _avg: { rating: true },
        _count: { rating: true },
      });
      await db.product.update({
        where: { id: existing.productId },
        data: {
          ratingAvg: agg._avg.rating ?? 0,
          ratingCount: agg._count.rating,
        },
      });
    }

    return NextResponse.json({ review });
  } catch (err) {
    console.error("[admin/reviews PUT]", err);
    const message = err instanceof Error ? err.message : "update-failed";
    return NextResponse.json({ error: "update-failed", message }, { status: 500 });
  }
});

// DELETE /api/admin/reviews/[id] — remove a review (recompute product rating)
export const DELETE = requireAdmin<Ctx>(async (_req: NextRequest, ctx: Ctx) => {
  try {
    const { id } = await ctx.params;
    const existing = await db.review.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const productId = existing.productId;
    await db.review.delete({ where: { id } });

    const agg = await db.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await db.product.update({
      where: { id: productId },
      data: {
        ratingAvg: agg._avg.rating ?? 0,
        ratingCount: agg._count.rating,
      },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[admin/reviews DELETE]", err);
    const message = err instanceof Error ? err.message : "delete-failed";
    return NextResponse.json({ error: "delete-failed", message }, { status: 500 });
  }
});
