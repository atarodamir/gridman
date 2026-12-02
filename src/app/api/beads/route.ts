import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const beads = await db.bead.findMany({ orderBy: { order: "asc" } });
    return NextResponse.json({ beads });
  } catch (e) {
    console.error("beads error", e);
    return NextResponse.json({ beads: [] }, { status: 500 });
  }
}
