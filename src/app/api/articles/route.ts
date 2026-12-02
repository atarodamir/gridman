import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const articles = await db.article.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ articles });
}
