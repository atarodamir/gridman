import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const stones = await db.stone.findMany({
      orderBy: { name: "asc" },
      include: {
        birthMonths: { select: { slug: true, title: true, monthNo: true } },
        _count: { select: { products: true } },
      },
    });
    return NextResponse.json({ stones });
  } catch (e) {
    console.error("stones error", e);
    return NextResponse.json({ stones: [] }, { status: 500 });
  }
}
