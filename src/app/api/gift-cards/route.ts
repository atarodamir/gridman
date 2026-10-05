import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/gift-cards?code=x — return balance
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get("code") ?? "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "missing-code" }, { status: 400 });
    }
    const card = await db.giftCard.findUnique({ where: { code } });
    if (!card) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }
    if (!card.active) {
      return NextResponse.json(
        { code: card.code, active: false, balance: 0 },
        { status: 200 }
      );
    }
    if (card.expiresAt && card.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { code: card.code, active: card.active, expired: true, balance: 0 },
        { status: 200 }
      );
    }
    return NextResponse.json({
      code: card.code,
      balance: card.balance,
      amount: card.amount,
      active: card.active,
      expiresAt: card.expiresAt?.toISOString() ?? null,
    });
  } catch (err) {
    console.error("[gift-cards GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/gift-cards — create a new gift card with random code
// Body: { email?: string, amount: number }
const postSchema = z.object({
  email: z.string().email().optional(),
  amount: z.number().int().min(10000), // min 1,000 toman
});

function randomCode(): string {
  // 12-char alphanumeric, no ambiguous chars (0/O, 1/I)
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 12; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  // format as XXXX-XXXX-XXXX
  return `${out.slice(0, 4)}-${out.slice(4, 8)}-${out.slice(8, 12)}`;
}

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
    const { email, amount } = parsed.data;

    // Generate unique code (retry up to 5x)
    let code = randomCode();
    for (let i = 0; i < 5; i++) {
      const exists = await db.giftCard.findUnique({ where: { code } });
      if (!exists) break;
      code = randomCode();
    }

    const card = await db.giftCard.create({
      data: {
        code,
        amount,
        balance: amount,
        email: email ?? null,
      },
    });
    return NextResponse.json(
      { code: card.code, amount: card.amount },
      { status: 201 }
    );
  } catch (err) {
    console.error("[gift-cards POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json(
      { error: "create-failed", message },
      { status: 500 }
    );
  }
}
