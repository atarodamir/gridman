import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const months = await db.birthMonth.findMany({
      orderBy: { monthNo: "asc" },
      include: { stones: { select: { slug: true, name: true, color: true, color2: true, chakra: true, description: true } } },
    });
    return NextResponse.json({ months });
  } catch (e) {
    console.error("birth months error", e);
    return NextResponse.json({ months: [] }, { status: 500 });
  }
}
