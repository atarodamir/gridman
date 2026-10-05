import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// POST /api/used-phone — estimate used phone price
const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(7),
  brand: z.string().min(1),
  model: z.string().min(1),
  storage: z.string().optional(),
  condition: z.enum(["like-new", "good", "fair", "broken"]),
});

// Simple rule-based estimator (in real life: DB lookup or LLM call)
function estimate(brand: string, model: string, condition: string): number {
  const base = Math.max(
    4000000,
    Math.round((model.length * 1500000 + brand.length * 800000) / 100000) * 100000
  );
  const mult = condition === "like-new" ? 0.7 : condition === "good" ? 0.55 : condition === "fair" ? 0.4 : 0.2;
  return Math.round((base * mult) / 100000) * 100000;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid-input", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const estimatedPrice = estimate(data.brand, data.model, data.condition);
  const record = await db.usedPhoneRequest.create({
    data: { ...data, estimatedPrice },
  });
  return NextResponse.json({ id: record.id, estimatedPrice });
}
