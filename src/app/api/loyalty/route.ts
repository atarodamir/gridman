import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/loyalty?email=x — return points balance
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = (searchParams.get("email") ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "missing-email" },
        { status: 400 }
      );
    }
    const record = await db.loyaltyPoint.findUnique({
      where: { email },
    });
    return NextResponse.json({ points: record?.points ?? 0 });
  } catch (err) {
    console.error("[loyalty GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/loyalty — earn or spend points
// Body: { email, action: "earn"|"spend", amount: number }
const postSchema = z.object({
  email: z.string().email(),
  action: z.enum(["earn", "spend"]),
  amount: z.number().int().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { action, amount } = parsed.data;

    // Upsert the loyalty record
    const existing = await db.loyaltyPoint.findUnique({
      where: { email },
    });

    let currentPoints = existing?.points ?? 0;

    if (action === "spend") {
      if (currentPoints < amount) {
        return NextResponse.json(
          {
            error: "insufficient-points",
            points: currentPoints,
            requested: amount,
          },
          { status: 400 }
        );
      }
      currentPoints -= amount;
    } else {
      currentPoints += amount;
    }

    const record = await db.loyaltyPoint.upsert({
      where: { email },
      update: { points: currentPoints },
      create: { email, points: currentPoints },
    });

    return NextResponse.json({
      email: record.email,
      points: record.points,
      action,
      amount,
    });
  } catch (err) {
    console.error("[loyalty POST]", err);
    const message = err instanceof Error ? err.message : "update-failed";
    return NextResponse.json(
      { error: "update-failed", message },
      { status: 500 }
    );
  }
}
