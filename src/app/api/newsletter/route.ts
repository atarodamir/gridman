import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

// GET /api/newsletter — list all subscribers (admin)
export async function GET() {
  try {
    const subscribers = await db.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      subscribers: subscribers.map((s) => ({
        id: s.id,
        email: s.email,
        active: s.active,
        createdAt: s.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[newsletter GET]", err);
    return NextResponse.json({ error: "fetch-failed" }, { status: 500 });
  }
}

// POST /api/newsletter — subscribe an email (upsert, no duplicates)
// Body: { email }
const postSchema = z.object({
  email: z.string().email(),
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

    const subscriber = await db.newsletterSubscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email, active: true },
    });

    return NextResponse.json(
      {
        id: subscriber.id,
        email: subscriber.email,
        active: subscriber.active,
        createdAt: subscriber.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[newsletter POST]", err);
    const message = err instanceof Error ? err.message : "subscribe-failed";
    return NextResponse.json(
      { error: "subscribe-failed", message },
      { status: 500 }
    );
  }
}
