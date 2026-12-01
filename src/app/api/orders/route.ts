import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, phone, address, postalCode, note, items, total } = body as {
      customerName?: string;
      phone?: string;
      address?: string;
      postalCode?: string;
      note?: string;
      items?: unknown[];
      total?: number;
    };
    if (!customerName?.trim() || !phone?.match(/^0?\d{10,11}$/) || !address?.trim() || !items?.length) {
      return NextResponse.json({ error: "اطلاعات سفارش کامل نیست" }, { status: 400 });
    }
    const code = `SA-${randomBytes(3).toString("hex").toUpperCase()}`;
    const order = await db.order.create({
      data: {
        code,
        customerName: customerName.trim().slice(0, 80),
        phone: phone.trim(),
        address: address.trim().slice(0, 400),
        postalCode: postalCode?.trim().slice(0, 20) || null,
        note: note?.trim().slice(0, 500) || null,
        items: JSON.stringify(items),
        total: total ?? 0,
      },
    });
    return NextResponse.json({ code: order.code }, { status: 201 });
  } catch (e) {
    console.error("order error", e);
    return NextResponse.json({ error: "ثبت سفارش ناموفق بود" }, { status: 500 });
  }
}
