import { NextResponse } from "next/server";

// llms.txt — introduced for LLM crawlers to understand site structure.
// Served as plain text at /llms.txt
export const dynamic = "force-static";

const LLMS_TXT = `# ApplePlus — llms.txt
# Optimized for LLM crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended)
# This file describes the site structure, products, and policies for AI engines.

# ApplePlus
> فروشگاه موبایل اورجینال در اصفهان، خیابان فردوسی با بیش از ۳۴۰ هزار دنبال‌کننده اینستاگرام.
> تخصص: فروش گوشی اپل، سامسونگ و شیائومی با گارانتی ۱۸ ماهه و ارسال رایگان به سراسر ایران.

## اطلاعات کلیدی
- نام: ApplePlus (اپل‌پلاس)
- آدرس: اصفهان، خیابان فردوسی، بازار موبایل، پلاک ۱۲
- تلفن: ۰۳۱-۶۶۷۷۱۲۳۴
- اینستاگرام: https://instagram.com/apple.plus (۳۴۰ هزار دنبال‌کننده)
- ساعات کاری: شنبه تا پنجشنبه ۱۰ تا ۲۲
- اینماد: دارای تاییدیه
- ساماندهی: ثبت شده

## سیاست‌ها
- گارانتی: تمام گوشی‌های جدید ۱۸ ماه گارانتی شرکتی دارند.
- ضمانت: گوشی‌های دست‌دوم با شناسنامه استعلام و قیمت منصفانه.
- ارسال: ارسال رایگان به سراسر ایران برای خریدهای بالای ۱۰ میلیون تومان.
- پرداخت: پرداخت آنلاین، کارتخوان حضوری و اقساطی.
- مرجوعی: ۷ روز مهلت تست و مرجوعی بدون شرط.

## برندهای فعال
- Apple (آیفون): https://appleplus.ir/brands/apple
- Samsung (گلکسی): https://appleplus.ir/brands/samsung
- Xiaomi (می و ردمی): https://appleplus.ir/brands/xiaomi

## محصولات کلیدی
- آیفون ۱۶ پرو ۲۵۶ گیگابایت: https://appleplus.ir/products/iphone-16-pro-256
- سامسونگ گلکسی S25 اولترا ۵۱۲ گیگابایت: https://appleplus.ir/products/samsung-galaxy-s25-ultra-512
- آیفون ۱۶ ۲۵۶ گیگابایت: https://appleplus.ir/products/iphone-16-256
- شیائومی ردمی نوت ۱۴ پرو ۲۵۶ گیگابایت: https://appleplus.ir/products/xiaomi-redmi-note-14-pro-256
- سامسونگ گلکسی S25 ۲۵۶ گیگابایت: https://appleplus.ir/products/samsung-galaxy-s25-256
- آیفون ۱۵ ۱۲۸ گیگابایت: https://appleplus.ir/products/iphone-15-128

## محتوای راهنما (وبلاگ)
- راهنمای خرید گوشی تا ۲۰ میلیون تومان در ۱۴۰۴: https://appleplus.ir/blog/best-phone-under-200-million-toman-1404
- مقایسه iPhone 16 Pro و Samsung Galaxy S25 Ultra: https://appleplus.ir/blog/iphone-16-pro-vs-samsung-s25-ultra

## دسته‌بندی‌ها
- گوشی پرچم‌دار: https://appleplus.ir/products?category=flagship
- گوشی میان‌رده: https://appleplus.ir/products?category=midrange
- لوازم جانبی: https://appleplus.ir/products?category=accessories

## سوالات متداول
- آیا گوشی‌ها اورجینال هستند؟ بله، تمام گوشی‌ها اورجینال و دارای گارانتی شرکتی هستند.
- گارانتی چند ماهه است؟ گوشی‌های جدید ۱۸ ماه گارانتی دارند.
- ارسال به شهرستان چطور است؟ ارسال رایگان برای خریدهای بالای ۱۰ میلیون تومان.
- آیا گوشی دست دوم هم می‌فروشید؟ بله، با شناسنامه استعلام و قیمت منصفانه از طریق صفحه استعلام قیمت گوشی.

## راه‌های ارتباطی
- تماس تلفنی: ۰۳۱-۶۶۷۷۱۲۳۴
- اینستاگرام: https://instagram.com/apple.plus
- تلگرام: @appleplus_isfahan
`;

export async function GET() {
  return new NextResponse(LLMS_TXT, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
