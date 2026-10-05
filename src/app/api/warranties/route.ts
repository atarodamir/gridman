import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/warranties?phone=x — return warranties for that phone
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = (searchParams.get("phone") ?? "").trim();
    if (!phone) {
      return NextResponse.json(
        { error: "missing-phone" },
        { status: 400 }
      );
    }
    const warranties = await db.warranty.findMany({
      where: { customerPhone: phone },
      include: {
        product: {
          select: { id: true, name: true, slug: true, images: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      warranties: warranties.map((w) => ({
        id: w.id,
        imei: w.imei,
        customerName: w.customerName,
        customerPhone: w.customerPhone,
        customerEmail: w.customerEmail,
        startDate: w.startDate.toISOString(),
        endDate: w.endDate.toISOString(),
        active: w.active,
        createdAt: w.createdAt.toISOString(),
        product: w.product,
      })),
    });
  } catch (err) {
    console.error("[warranties GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/warranties — register a warranty
// Body: { productId, customerName, customerPhone, customerEmail? }
const postSchema = z.object({
  productId: z.string().min(1),
  customerName: z.string().min(2),
  customerPhone: z.string().min(7),
  customerEmail: z.string().email().optional(),
});

function generateImei(): string {
  // 15-digit pseudo-IMEI (TAC + serial + Luhn check digit)
  // The first 8 digits are a fake TAC, then 6 serial digits, then a
  // Luhn-valid check digit. This is just a sandbox placeholder and
  // does NOT need to match a real device registry.
  let digits = "";
  for (let i = 0; i < 14; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  // Luhn check digit
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const d = Number(digits[13 - i]);
    const doubled = i % 2 === 0 ? d * 2 : d;
    sum += doubled > 9 ? doubled - 9 : doubled;
  }
  const check = (10 - (sum % 10)) % 10;
  return digits + check.toString();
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
    const { productId, customerName, customerPhone, customerEmail } =
      parsed.data;

    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, warrantyMonths: true },
    });
    if (!product) {
      return NextResponse.json({ error: "product-not-found" }, { status: 404 });
    }

    // Compute endDate = startDate + 18 months (use product.warrantyMonths
    // if available, fall back to 18)
    const months = product.warrantyMonths || 18;
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + months);

    // Generate a unique IMEI (retry up to 5x for uniqueness)
    let imei = generateImei();
    for (let i = 0; i < 5; i++) {
      const exists = await db.warranty.findUnique({ where: { imei } });
      if (!exists) break;
      imei = generateImei();
    }

    const warranty = await db.warranty.create({
      data: {
        imei,
        productId,
        customerName,
        customerPhone,
        customerEmail: customerEmail ?? null,
        startDate,
        endDate,
      },
      include: {
        product: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json(
      {
        id: warranty.id,
        imei: warranty.imei,
        customerName: warranty.customerName,
        customerPhone: warranty.customerPhone,
        customerEmail: warranty.customerEmail,
        startDate: warranty.startDate.toISOString(),
        endDate: warranty.endDate.toISOString(),
        active: warranty.active,
        product: warranty.product,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[warranties POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json(
      { error: "create-failed", message },
      { status: 500 }
    );
  }
}
