import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const article = await db.article.findUnique({ where: { slug } });
  if (!article) return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 });
  const related = await db.article.findMany({
    where: { slug: { not: slug } },
    take: 3,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ article, related });
}
