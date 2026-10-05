import { NextResponse } from "next/server";
import { BRANDS } from "@/lib/static-data";

// GET /api/brands — all brands (static data)
export async function GET() {
  return NextResponse.json({ brands: BRANDS });
}
