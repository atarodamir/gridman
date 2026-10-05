import { NextResponse } from "next/server";
import { BUNDLES_STATIC } from "@/lib/static-data";

// GET /api/bundles — active bundles with items expanded (static data)
export async function GET() {
  return NextResponse.json({ bundles: BUNDLES_STATIC });
}
