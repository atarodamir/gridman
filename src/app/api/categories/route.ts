import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/static-data";

// GET /api/categories — all categories (static data)
export async function GET() {
  return NextResponse.json({ categories: CATEGORIES });
}
