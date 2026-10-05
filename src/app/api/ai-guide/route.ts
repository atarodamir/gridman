import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/ai-guide
// Body: { budget: number, priorities: string[], usage: string }
// Returns: AI-generated personalized buying guide with 2-3 product recommendations
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      budget?: number;
      priorities?: string[];
      usage?: string;
    };
    const budget = body.budget ?? 50000000;
    const priorities = body.priorities ?? [];
    const usage = body.usage ?? "عمومی";

    // Filter products within budget
    const candidates = await db.product.findMany({
      where: {
        isAvailable: true,
        OR: [
          { price: { lte: budget } },
          { discountPrice: { lte: budget } },
        ],
      },
      include: { brand: true },
      take: 12,
    });

    if (candidates.length === 0) {
      return NextResponse.json({
        guide: "متاسفم، با این بودجه محصولی در ApplePlus پیدا نشد. لطفاً بودجه را افزایش دهید.",
        matches: [],
      });
    }

    const catalog = candidates
      .map(
        (p, i) =>
          `${i + 1}. ${p.name} — برند ${p.brand?.name ?? ""}، قیمت ${Math.round(
            Number(p.discountPrice ?? p.price) / 10
          ).toLocaleString("fa-IR")} تومان، ${p.description.slice(0, 100)}`
      )
      .join("\n");

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: `تو کارشناس موبایل ApplePlus اصفهان هستی. یک راهنمای خرید شخصی‌سازی‌شده فارسی بنویس.

اطلاعات کاربر:
- بودجه: ${Math.round(budget / 10).toLocaleString("fa-IR")} تومان
- اولویت‌ها: ${priorities.join("، ") || "نامشخص"}
- کاربرد: ${usage}

کاتالوگ محصولات ApplePlus:
${catalog}

پاسخ را فقط به این فرمت JSON بده (بدون متن اضافه، بدون markdown):
{
  "intro": "یک پاراگراف ۴۰-۶۰ کلمه‌ای که مستقیماً به کاربر پاسخ دهد چه گوشی با این بودجه و اولویت مناسب است (answer-first)",
  "indices": [شماره۱، شماره۲، شماره۳]،
  "reasons": ["دلیل انتخاب محصول ۱"، "دلیل انتخاب محصول ۲"، "دلیل انتخاب محصول ۳"]،
  "tips": ["یک نکته کلیدی خرید"]
}`,
        },
        { role: "user", content: `راهنمای خرید برایم بنویس.` },
      ],
      thinking: { type: "disabled" },
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "parse-failed", raw: text }, { status: 500 });
    }
    const parsed = JSON.parse(jsonMatch[0]) as {
      intro: string;
      indices: number[];
      reasons: string[];
      tips: string[];
    };

    const matched = (parsed.indices || [])
      .filter((i) => i >= 1 && i <= candidates.length)
      .map((i, idx) => ({
        product: candidates[i - 1],
        reason: parsed.reasons?.[idx] ?? "",
      }))
      .filter((x) => x.product)
      .slice(0, 3);

    return NextResponse.json({
      intro: parsed.intro,
      matches: matched.map((m) => ({
        id: m.product.id,
        name: m.product.name,
        slug: m.product.slug,
        price: m.product.price,
        discountPrice: m.product.discountPrice,
        images: m.product.images,
        brand: m.product.brand?.name ?? null,
        reason: m.reason,
      })),
      tips: parsed.tips ?? [],
    });
  } catch (e) {
    console.error("[/api/ai-guide] error:", e);
    return NextResponse.json(
      { error: "ai-guide-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
