import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/bundles — return active bundles with items expanded
// Each bundle has `items: JSON string of [{ productId, quantity }]`
// We expand to include product details (name, slug, images, price)
// and compute savings vs the sum of individual effective prices.
type BundleItem = { productId: string; quantity: number };

export async function GET(_req: NextRequest) {
  try {
    const bundles = await db.bundle.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
    });

    const expanded = await Promise.all(
      bundles.map(async (b) => {
        let items: BundleItem[] = [];
        try {
          items = JSON.parse(b.items) as BundleItem[];
        } catch {
          items = [];
        }
        const ids = items.map((it) => it.productId);
        const products = await db.product.findMany({
          where: { id: { in: ids } },
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            price: true,
            discountPrice: true,
          },
        });
        const productMap = new Map(products.map((p) => [p.id, p]));

        const expandedItems = items
          .map((it) => {
            const p = productMap.get(it.productId);
            if (!p) return null;
            const effective = Number(p.discountPrice ?? p.price);
            return {
              productId: p.id,
              name: p.name,
              slug: p.slug,
              images: p.images,
              quantity: it.quantity,
              unitPrice: effective,
              lineTotal: effective * it.quantity,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        const originalTotal = expandedItems.reduce(
          (sum, it) => sum + it.lineTotal,
          0
        );
        const savings = Math.max(0, originalTotal - Number(b.price));

        return {
          id: b.id,
          name: b.name,
          slug: b.slug,
          description: b.description,
          discountPercent: b.discountPercent,
          price: b.price,
          image: b.image,
          active: b.active,
          createdAt: b.createdAt.toISOString(),
          items: expandedItems,
          originalTotal,
          savings,
        };
      })
    );

    return NextResponse.json({ bundles: expanded });
  } catch (err) {
    console.error("[bundles GET]", err);
    const message = err instanceof Error ? err.message : "fetch-failed";
    return NextResponse.json(
      { error: "fetch-failed", message },
      { status: 500 }
    );
  }
}
