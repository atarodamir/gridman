import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// POST /api/coupons — validate a coupon against a cart total
// Body: { code: string, cartTotal: number }
// Returns: { valid: true, discount, type, value, finalTotal } |
//          { valid: false, reason: string }
const schema = z.object({
  code: z.string().min(1).max(64),
  cartTotal: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, reason: "invalid-input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { code, cartTotal } = parsed.data;
    const normalized = code.trim().toUpperCase();

    const coupon = await db.coupon.findUnique({
      where: { code: normalized },
    });

    if (!coupon) {
      return NextResponse.json(
        { valid: false, reason: "not-found" },
        { status: 200 }
      );
    }

    if (!coupon.active) {
      return NextResponse.json(
        { valid: false, reason: "inactive" },
        { status: 200 }
      );
    }

    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { valid: false, reason: "expired" },
        { status: 200 }
      );
    }

    if (coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json(
        { valid: false, reason: "max-uses-reached" },
        { status: 200 }
      );
    }

    if (cartTotal < Number(coupon.minPurchase)) {
      return NextResponse.json(
        {
          valid: false,
          reason: "below-min-purchase",
          minPurchase: Number(coupon.minPurchase),
        },
        { status: 200 }
      );
    }

    // Compute discount
    let discount = 0;
    if (coupon.type === "percent") {
      const pct = Math.max(0, Math.min(100, Number(coupon.value)));
      discount = Math.round((cartTotal * pct) / 100);
    } else if (coupon.type === "fixed") {
      discount = Math.min(Number(coupon.value), cartTotal);
    } else {
      return NextResponse.json(
        { valid: false, reason: "unknown-type" },
        { status: 200 }
      );
    }

    const finalTotal = Math.max(0, cartTotal - discount);

    return NextResponse.json({
      valid: true,
      discount,
      type: coupon.type,
      value: Number(coupon.value),
      finalTotal,
    });
  } catch (err) {
    console.error("[coupons POST]", err);
    const message = err instanceof Error ? err.message : "validate-failed";
    return NextResponse.json(
      { valid: false, reason: "validate-failed", message },
      { status: 500 }
    );
  }
}

// GET /api/coupons — list all coupons (admin use)
export async function GET() {
  try {
    const coupons = await db.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ coupons });
  } catch (err) {
    console.error("[coupons GET]", err);
    return NextResponse.json(
      { error: "fetch-failed" },
      { status: 500 }
    );
  }
}
