import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  sku: z.string().min(2).optional(),
  description: z.string().min(5).optional(),
  longDescription: z.string().optional().nullable(),
  price: z.number().int().positive().optional(),
  discountPrice: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0).optional(),
  currency: z.string().optional(),
  condition: z.enum(["new", "used", "refurbished"]).optional(),
  priceValidUntil: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  warrantyMonths: z.number().int().min(0).optional(),
  images: z.string().optional(),
  specs: z.string().optional(),
  ratingAvg: z.number().min(0).max(5).optional(),
  ratingCount: z.number().int().min(0).optional(),
  brandSlug: z.string().optional().nullable(),
  categorySlug: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ slug: string }> };

// PUT /api/admin/products/[slug] — update a product by slug
export const PUT = requireAdmin<Ctx>(async (req: NextRequest, ctx: Ctx) => {
  try {
    const { slug } = await ctx.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await db.product.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const { brandSlug, categorySlug, priceValidUntil, ...rest } = parsed.data;

    const data: Record<string, unknown> = { ...rest };
    if (priceValidUntil !== undefined) {
      data.priceValidUntil = priceValidUntil ? new Date(priceValidUntil) : null;
    }
    if (brandSlug !== undefined) {
      if (brandSlug === null) {
        data.brandId = null;
      } else {
        const b = await db.brand.findUnique({ where: { slug: brandSlug } });
        if (!b) {
          return NextResponse.json({ error: "brand-not-found" }, { status: 400 });
        }
        data.brandId = b.id;
      }
    }
    if (categorySlug !== undefined) {
      if (categorySlug === null) {
        data.categoryId = null;
      } else {
        const c = await db.category.findUnique({ where: { slug: categorySlug } });
        if (!c) {
          return NextResponse.json({ error: "category-not-found" }, { status: 400 });
        }
        data.categoryId = c.id;
      }
    }

    const product = await db.product.update({ where: { slug }, data });
    return NextResponse.json({ product });
  } catch (err) {
    console.error("[admin/products PUT]", err);
    const message = err instanceof Error ? err.message : "update-failed";
    return NextResponse.json({ error: "update-failed", message }, { status: 500 });
  }
});

// DELETE /api/admin/products/[slug] — delete a product by slug
export const DELETE = requireAdmin<Ctx>(async (_req: NextRequest, ctx: Ctx) => {
  try {
    const { slug } = await ctx.params;
    const existing = await db.product.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }
    await db.product.delete({ where: { slug } });
    return NextResponse.json({ ok: true, slug });
  } catch (err) {
    console.error("[admin/products DELETE]", err);
    const message = err instanceof Error ? err.message : "delete-failed";
    return NextResponse.json({ error: "delete-failed", message }, { status: 500 });
  }
});
