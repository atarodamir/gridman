import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const design = await db.design.findUnique({ where: { code } });
  if (!design) return NextResponse.json({ error: "طراحی یافت نشد" }, { status: 404 });
  await db.design.update({ where: { code }, data: { views: { increment: 1 } } });
  return NextResponse.json({ design });
}
