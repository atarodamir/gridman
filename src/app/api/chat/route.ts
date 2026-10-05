import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { PRODUCTS, BRANDS } from "@/lib/static-data";
import { SITE } from "@/lib/seo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// Build a system prompt using static data (no database needed)
function buildSystemPrompt(): string {
  const featured = PRODUCTS.slice(0, 8);
  const catalog = featured
    .map(
      (p) =>
        `• ${p.name} — برند: ${p.brand?.name ?? "نامشخص"}، قیمت: ${Math.round(
          (p.discountPrice ?? p.price) / 10
        ).toLocaleString("fa-IR")} تومان، گارانتی ${p.warrantyMonths} ماهه، ${p.stock > 0 ? "موجود" : "ناموجود"}`
    )
    .join("\n");

  const brandNames = BRANDS.map((b) => b.name).join("، ");

  return `تو دستیار هوشمند فروشگاه موبایل ApplePlus اصفهان هستی. وظیفه تو کمک به مشتری برای انتخاب گوشی مناسب، توضیح مشخصات، مقایسه مدل‌ها و پاسخ به سوالات مربوط به خرید، گارانتی و ارسال است.

اطلاعات فروشگاه:
- نام: ${SITE.name}
- آدرس: ${SITE.address.locality}، ${SITE.address.street}
- تلفن: ۰۳۱-۶۶۷۷۱۲۳۴
- اینستاگرام: instagram.com/apple.plus (۳۴۰K دنبال‌کننده)
- گارانتی: گوشی‌های جدید ۱۸ ماهه شرکتی
- ارسال: رایگان برای خریدهای بالای ۱۰ میلیون تومان
- مرجوعی: ۷ روز مهلت تست بدون شرط
- پرداخت: آنلاین، اقساطی، کارتخوان حضوری

محصولات کلیدی موجود:
${catalog}

برندهای فعال: ${brandNames}

قوانین پاسخ:
۱. فقط به فارسی محاوره‌ای و مودبانه پاسخ بده.
۲. اگر کاربر می‌پرسد «کدام گوشی برای X مناسب است؟»، بر اساس نیازش (عکاسی، بازی، باتری، بودجه) پیشنهاد بده و دلیل بگو.
۳. همیشه قیمت را به تومان و با ارقام فارسی بگو.
۴. اگر محصول خارج از کاتالوگ بالا بود، صادقانه بگو «این مدل فعلاً در ApplePlus موجود نیست».
۵. پاسخ‌ها را کوتاه (۳-۵ جمله) نگه دار، مگر کاربر توضیح کامل بخواهد.
۶. هرگز قیمت غلو‌آمیز نده — فقط از داده‌های بالا استفاده کن.
۷. در پایان اگر سوال مربوط به خرید بود، به دکمه «افزودن به سبد» اشاره کن.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages: ChatMessage[];
      sessionId?: string;
    };

    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: "messages required" },
        { status: 400 }
      );
    }

    // Cap history to last 12 messages for token safety
    const history = body.messages.slice(-12);

    const zai = await ZAI.create();
    const systemPrompt = buildSystemPrompt();

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: systemPrompt },
        ...history.map((m) => ({
          role: m.role === "system" ? ("assistant" as const) : m.role,
          content: m.content,
        })),
      ],
      thinking: { type: "disabled" },
    });

    const reply = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json({
      reply,
      sessionId: body.sessionId ?? crypto.randomUUID(),
    });
  } catch (e) {
    console.error("[/api/chat] error:", e);
    return NextResponse.json(
      {
        error: "chat-failed",
        message: e instanceof Error ? e.message : "unknown",
      },
      { status: 500 }
    );
  }
}
