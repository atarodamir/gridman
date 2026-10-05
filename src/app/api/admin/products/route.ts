import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// Zod schema for Product create — matches Product model.
const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  sku: z.string().min(2),
  description: z.string().min(5),
  longDescription: z.string().optional(),
  price: z.number().int().positive(),
  discountPrice: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0).default(0),
  currency: z.string().default("IRR"),
  condition: z.enum(["new", "used", "refurbished"]).default("new"),
  priceValidUntil: z.string().optional(),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  warrantyMonths: z.number().int().min(0).default(18),
  images: z.string(), // JSON-encoded array
  specs: z.string(), // JSON-encoded object
  ratingAvg: z.number().min(0).max(5).default(0),
  ratingCount: z.number().int().min(0).default(0),
  brandSlug: z.string().optional(),
  categorySlug: z.string().optional(),
});

// POST /api/admin/products — create a product
export const POST = requireAdmin(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Brand / Category resolution by slug (admin-friendly)
    let brandId: string | undefined;
    let categoryId: string | undefined;
    if (parsed.data.brandSlug) {
      const b = await db.brand.findUnique({ where: { slug: parsed.data.brandSlug } });
      if (!b) {
        return NextResponse.json({ error: "brand-not-found" }, { status: 400 });
      }
      brandId = b.id;
    }
    if (parsed.data.categorySlug) {
      const c = await db.category.findUnique({ where: { slug: parsed.data.categorySlug } });
      if (!c) {
        return NextResponse.json({ error: "category-not-found" }, { status: 400 });
      }
      categoryId = c.id;
    }

    const {
      brandSlug: _bs,
      categorySlug: _cs,
      priceValidUntil,
      ...rest
    } = parsed.data;

    const data = {
      ...rest,
      brandId,
      categoryId,
      priceValidUntil: priceValidUntil ? new Date(priceValidUntil) : null,
    };

    const product = await db.product.create({ data });
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[admin/products POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json({ error: "create-failed", message }, { status: 500 });
  }
});

// GET /api/admin/products — list all products including hidden (admin overview)
export const GET = requireAdmin(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const take = Number(searchParams.get("take") ?? 50);
    const products = await db.product.findMany({
      include: { brand: true, category: true },
      orderBy: { updatedAt: "desc" },
      take: Math.min(take, 200),
    });
    return NextResponse.json({ products });
  } catch (err) {
    console.error("[admin/products GET]", err);
    return NextResponse.json({ error: "list-failed" }, { status: 500 });
  }
});
