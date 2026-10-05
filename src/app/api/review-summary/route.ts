import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/review-summary?productId=X
// LLM reads all verified reviews for a product and returns a concise summary
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const reviews = await db.review.findMany({
    where: { productId, verified: true },
    take: 30,
  });

  if (reviews.length === 0) {
    return NextResponse.json({
      summary: "هنوز نظری برای این محصول ثبت نشده است.",
      pros: [],
      cons: [],
    });
  }

  const reviewText = reviews
    .map((r, i) => `${i + 1}. ${r.author} (${r.rating}★): ${r.comment}`)
    .join("\n");

  try {
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: `تو دستیار تحلیل نظرات مشتریان فروشگاه موبایل ApplePlus هستی. نظرات زیر را تحلیل کن و خلاصه کوتاه فارسی + نقطه قوت‌ها و ضعف‌ها را استخراج کن.

نظرات:
${reviewText}

پاسخ را فقط به این فرمت JSON بده (بدون متن اضافه):
{
  "summary": "یک پاراگراف ۲-۳ جمله‌ای خلاصه نظرات",
  "pros": ["نقطه قوت ۱", "نقطه قوت ۲", "نقطه قوت ۳"],
  "cons": ["نقطه ضعف ۱", "نقطه ضعف ۲"]
}`,
        },
        { role: "user", content: "خلاصه نظرات را بده." },
      ],
      thinking: { type: "disabled" },
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "parse-failed", raw: text }, { status: 500 });
    }
    const parsed = JSON.parse(jsonMatch[0]) as {
      summary: string;
      pros: string[];
      cons: string[];
    };
    return NextResponse.json(parsed);
  } catch (e) {
    console.error("[/api/review-summary] error:", e);
    return NextResponse.json(
      { error: "summary-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
