import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { config, totalPrice, title } = body as { config?: string; totalPrice?: number; title?: string };
    if (!config || typeof totalPrice !== "number") {
      return NextResponse.json({ error: "تنظیمات طراحی نامعتبر است" }, { status: 400 });
    }
    const code = randomBytes(4).toString("hex");
    const design = await db.design.create({
      data: { code, config, totalPrice, title: title?.slice(0, 80) || "طراحی اختصاصی من" },
    });
    return NextResponse.json({ code: design.code }, { status: 201 });
  } catch (e) {
    console.error("design save error", e);
    return NextResponse.json({ error: "ذخیره طراحی ناموفق بود" }, { status: 500 });
  }
}
