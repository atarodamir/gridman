import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  if (!productId) return NextResponse.json({ reviews: [] });
  const reviews = await db.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, name, rating, comment } = body as {
      productId?: string;
      name?: string;
      rating?: number;
      comment?: string;
    };
    if (!productId || !name?.trim() || !comment?.trim() || !rating) {
      return NextResponse.json({ error: "همه فیلدها الزامی است" }, { status: 400 });
    }
    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

    const review = await db.review.create({
      data: { productId, name: name.trim().slice(0, 60), rating: Math.min(5, Math.max(1, Math.round(rating))), comment: comment.trim().slice(0, 1000) },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (e) {
    console.error("review post error", e);
    return NextResponse.json({ error: "ثبت نظر ناموفق بود" }, { status: 500 });
  }
}
