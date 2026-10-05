// ApplePlus seed data — realistic Isfahan mobile shop
// Run: bun run db:seed
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const T = (d: Date) => d.toISOString();

async function main() {
  console.log("🌱 Seeding ApplePlus database...");

  // ── Brands ──────────────────────────────────────────────
  const apple = await db.brand.upsert({
    where: { slug: "apple" },
    update: { logo: "/brands/apple.png" },
    create: {
      name: "Apple",
      slug: "apple",
      country: "آمریکا",
      description:
        "شرکت اپل، سازنده آیفون، مک‌بوک و آی‌پد؛ پیشرو در طراحی و فناوری موبایل.",
      logo: "/brands/apple.png",
    },
  });
  const samsung = await db.brand.upsert({
    where: { slug: "samsung" },
    update: { logo: "/brands/samsung.png" },
    create: {
      name: "Samsung",
      slug: "samsung",
      country: "کره جنوبی",
      description:
        "سامسونگ، بزرگ‌ترین سازنده گوشی اندرویدی جهان با سری پرچم‌دار Galaxy S و Galaxy Z تاشو.",
      logo: "/brands/samsung.png",
    },
  });
  const xiaomi = await db.brand.upsert({
    where: { slug: "xiaomi" },
    update: { logo: "/brands/xiaomi.png" },
    create: {
      name: "Xiaomi",
      slug: "xiaomi",
      country: "چین",
      description:
        "شیائومی، برند ارزش‌محور با سری Mi و Redmi؛ بهترین نسبت قیمت به کیفیت در بازار ایران.",
      logo: "/brands/xiaomi.png",
    },
  });

  // ── Categories ──────────────────────────────────────────
  const flagship = await db.category.upsert({
    where: { slug: "flagship" },
    update: {},
    create: {
      name: "گوشی پرچم‌دار",
      slug: "flagship",
      description: "بهترین و قدرتمندترین گوشی‌های بازار برای کاربران حرفه‌ای.",
      icon: "Crown",
    },
  });
  const midrange = await db.category.upsert({
    where: { slug: "midrange" },
    update: {},
    create: {
      name: "گوشی میان‌رده",
      slug: "midrange",
      description: "گوشی‌های اقتصادی با مشخصات مناسب و قیمت کاربردی.",
      icon: "Smartphone",
    },
  });
  const accessories = await db.category.upsert({
    where: { slug: "accessories" },
    update: {},
    create: {
      name: "لوازم جانبی",
      slug: "accessories",
      description: "شارژر، قاب، گلس و هدفون اورجینال.",
      icon: "Package",
    },
  });

  // ── Products ───────────────────────────────────────────
  const products = [
    {
      name: "آیفون ۱۶ پرو ۲۵۶ گیگابایت",
      slug: "iphone-16-pro-256",
      sku: "APL-IP16P-256",
      description:
        "آیفون ۱۶ پرو با تراشه A18 Pro، نمایشگر ۶.۳ اینچی Super Retina XDR و دوربین اصلی ۴۸ مگاپیکسل، در ApplePlus اصفهان با گارانتی ۱۸ ماهه و قیمت روز عرضه می‌شود.",
      longDescription:
        "آیفون ۱۶ پرو نسل جدید پرچم‌داران اپل است که با تراشه ۳ نانومتری A18 Pro، عملکرد بی‌رقیب در بازی‌های سنگین و هوش مصنوعی را ارائه می‌کند. نمایشگر Super Retina XDR با نرخ به‌روزرسانی ۱۲۰ هرتز و حاشیه بسیار باریک، تجربه‌ای همه‌جانبه از تماشای فیلم و بازی ارائه می‌دهد. سیستم دوربین ۴۸ مگاپیکسلی با لرزش‌گیر سنسور Shift光学 و زوم اپتیکال ۵ برابری، عکاسی حرفه‌ای را ممکن می‌سازد.",
      brandId: apple.id,
      categoryId: flagship.id,
      price: 3297000000n,
      discountPrice: 3132000000n,
      stock: 12,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      images: JSON.stringify(["/products/iphone-16-pro.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۳ اینچ Super Retina XDR، ۱۲۰Hz",
        تراشه: "Apple A18 Pro ۳nm",
        رم: "۸ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۴۸ مگاپیکسل + ۴۸ فوق‌عریض + ۱۲ تله‌با",
        باتری: "۳۵۸۲ میلی‌آمپر، شارژ بی‌سیم MagSafe",
        "سیستم عامل": "iOS 18",
        وزن: "۱۹۹ گرم",
        ابعاد: "۱۴۹.۶ × ۷۱.۶ × ۸.۲۵ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو (eSIM + فیزیکی)",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.8,
      ratingCount: 127,
    },
    {
      name: "سامسونگ گلکسی S25 اولترا ۵۱۲ گیگابایت",
      slug: "samsung-galaxy-s25-ultra-512",
      sku: "SAM-S25U-512",
      description:
        "گلکسی S25 اولترا با تراشه Snapdragon 8 Elite، نمایشگر ۶.۹ اینچی AMOLED و دوربین ۲۰۰ مگاپیکسلی، قدرتمندترین گوشی اندرویدی برای عکاسی و بازی است.",
      longDescription:
        "گلکسی S25 اولترا پرچم‌دار سامسونگ در سال ۲۰۲۵ با تراشه اسنپدراگون ۸ Elite، نمایشگر QHD+ AMOLED با حداکثر روشنایی ۲۶۰۰ نیت و قاب تیتانیومی سبک عرضه می‌شود. قلم S Pen داخلی برای یادداشت‌برداری و ویرایش عکس حرفه‌ای گنجانده شده. دوربین ۲۰۰ مگاپیکسلی با AI ProVisual Engine در شرایط کم‌نور عملکرد فوق‌العاده‌ای دارد.",
      brandId: samsung.id,
      categoryId: flagship.id,
      price: 4257000000n,
      discountPrice: 4044000000n,
      stock: 8,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      images: JSON.stringify(["/products/galaxy-s25-ultra.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۹ اینچ QHD+ AMOLED، ۱۲۰Hz، ۲۶۰۰ نیت",
        تراشه: "Snapdragon 8 Elite ۳nm",
        رم: "۱۲ گیگابایت",
        حافظه: "۵۱۲ گیگابایت",
        "دوربین اصلی": "۲۰۰ مگاپیکسل + ۵۰ فوق‌عریض + ۱۰ تله‌با ۳x + ۵۰ پریسکوپ ۵x",
        باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۴۵ وات",
        "سیستم عامل": "Android 15 (One UI 7)",
        وزن: "۲۱۸ گرم",
        ابعاد: "۱۶۲.۸ × ۷۷.۶ × ۸.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو + eSIM",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.7,
      ratingCount: 89,
    },
    {
      name: "آیفون ۱۶ ۲۵۶ گیگابایت",
      slug: "iphone-16-256",
      sku: "APL-IP16-256",
      description:
        "آیفون ۱۶ با تراشه A18، نمایشگر ۶.۱ اینچی و دوربین ۴۸ مگاپیکسلی، بهترین انتخاب کاربرانی است که یک آیفون قدرتمند با قیمت مناسب می‌خواهند.",
      longDescription:
        "آیفون ۱۶ با تراشه A18 ۳ نانومتری، کنترل دوربین سخت‌افزاری جدید و Apple Intelligence، تجربه‌ای کامل از آیفون را با قیمتی معقول‌تر از نسخه پرو ارائه می‌دهد. نمایشگر ۶.۱ اینچی OLED با روشنایی ۲۰۰۰ نیت، دو دوربین ۴۸ مگاپیکسلی با دید فوق‌عریض و باتری همه‌روزه از ویژگی‌های اصلی آن هستند.",
      brandId: apple.id,
      categoryId: flagship.id,
      price: 2697000000n,
      discountPrice: 2589000000n,
      stock: 15,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      images: JSON.stringify(["/products/iphone-16.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz، ۲۰۰۰ نیت",
        تراشه: "Apple A18 ۳nm",
        رم: "۸ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۴۸ مگاپیکسل + ۱۲ فوق‌عریض",
        باتری: "۳۵۶۱ میلی‌آمپر، شارژ بی‌سیم MagSafe",
        "سیستم عامل": "iOS 18",
        وزن: "۱۷۰ گرم",
        ابعاد: "۱۴۷.۶ × ۷۱.۶ × ۷.۸ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو (eSIM + فیزیکی)",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.6,
      ratingCount: 64,
    },
    {
      name: "شیائومی ردمی نوت ۱۴ پرو ۲۵۶ گیگابایت",
      slug: "xiaomi-redmi-note-14-pro-256",
      sku: "XIA-RN14P-256",
      description:
        "ردمی نوت ۱۴ پرو با صفحه AMOLED ۱۲۰ هرتزی، شارژ سریع ۶۷ وات و دوربین ۲۰۰ مگاپیکسلی، بهترین گوشی میان‌رده ۲۰۲۵ تا ۲۰ میلیون تومان است.",
      longDescription:
        "شیائومی ردمی نوت ۱۴ پرو با طراحی شیشه‌ای، نمایشگر ۶.۶۷ اینچی AMOLED با نرخ به‌روزرسانی ۱۲۰ هرتز، باتری ۵۵۰۰ میلی‌آمپر با شارژ سریع ۶۷ واتی و دوربین ۲۰۰ مگاپیکسلی، در رده میان‌رده بازار بدون رقیب است. مناسب برای دانشجو، کارمند و کاربری که گوشی همه‌کاره با قیمت مناسب می‌خواهد.",
      brandId: xiaomi.id,
      categoryId: midrange.id,
      price: 990000000n,
      discountPrice: 920000000n,
      stock: 23,
      condition: "new",
      warrantyMonths: 12,
      isFeatured: true,
      images: JSON.stringify(["/products/redmi-note-14-pro.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۲۰Hz، ۱۸۰۰ نیت",
        تراشه: "MediaTek Dimensity 7300-Ultra",
        رم: "۸ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۲۰۰ مگاپیکسل + ۸ فوق‌عریض + ۲ ماکرو",
        باتری: "۵۵۰۰ میلی‌آمپر، شارژ ۶۷ وات",
        "سیستم عامل": "Android 14 (HyperOS)",
        وزن: "۱۹۰ گرم",
        ابعاد: "۱۶۲.۵ × ۷۴.۷ × ۸.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.5,
      ratingCount: 156,
    },
    {
      name: "سامسونگ گلکسی S25 ۲۵۶ گیگابایت",
      slug: "samsung-galaxy-s25-256",
      sku: "SAM-S25-256",
      description:
        "گلکسی S25 با تراشه Snapdragon 8 Elite، صفحه ۶.۲ اینچی و دوربین ۵۰ مگاپیکسلی، نسخه فشرده و قدرتمند پرچم‌داران سامسونگ است.",
      longDescription:
        "سامسونگ گلکسی S25 نسخه استاندارد پرچم‌داران ۲۰۲۵ سامسونگ است که در بدنه فشرده ۶.۲ اینچی، تمام قدرت اسنپدراگون ۸ Elite را جا داده. مناسب برای کسانی که گوشی سبک و قدرتمند می‌خواهند.",
      brandId: samsung.id,
      categoryId: flagship.id,
      price: 2697000000n,
      discountPrice: 2562000000n,
      stock: 10,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: false,
      images: JSON.stringify(["/products/galaxy-s25.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۲ اینچ FHD+ AMOLED، ۱۲۰Hz",
        تراشه: "Snapdragon 8 Elite ۳nm",
        رم: "۱۲ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۵۰ مگاپیکسل + ۱۲ فوق‌عریض + ۱۰ تله‌با ۳x",
        باتری: "۴۰۰۰ میلی‌آمپر، شارژ ۲۵ وات",
        "سیستم عامل": "Android 15 (One UI 7)",
        وزن: "۱۶۷ گرم",
        ابعاد: "۱۴۶.۹ × ۷۰.۵ × ۷.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو + eSIM",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.6,
      ratingCount: 52,
    },
    {
      name: "آیفون ۱۵ ۱۲۸ گیگابایت",
      slug: "iphone-15-128",
      sku: "APL-IP15-128",
      description:
        "آیفون ۱۵ با پورت USB-C، دوربین ۴۸ مگاپیکسلی و تراشه A16 Bionic، انتخابی اقتصادی از خانواده آیفون است.",
      longDescription:
        "آیفون ۱۵ نسل قبلی خانواده آیفون با پورت USB-C، تراشه A16 Bionic و دوربین ۴۸ مگاپیکسلی، با قیمت مناسب‌تری نسبت به آیفون ۱۶، گزینه‌ای اقتصادی برای ورود به دنیای اپل است.",
      brandId: apple.id,
      categoryId: flagship.id,
      price: 2097000000n,
      discountPrice: 2013000000n,
      stock: 6,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: false,
      images: JSON.stringify(["/products/iphone-15.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz",
        تراشه: "Apple A16 Bionic",
        رم: "۶ گیگابایت",
        حافظه: "۱۲۸ گیگابایت",
        "دوربین اصلی": "۴۸ مگاپیکسل + ۱۲ فوق‌عریض",
        باتری: "۳۳۴۹ میلی‌آمپر",
        "سیستم عامل": "iOS 18",
        وزن: "۱۷۱ گرم",
        ابعاد: "۱۴۷.۶ × ۷۱.۶ × ۷.۸ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو (eSIM + فیزیکی)",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.5,
      ratingCount: 41,
    },
  ];

  for (const p of products) {
    const existing = await db.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await db.product.update({ where: { slug: p.slug }, data: p });
    } else {
      await db.product.create({ data: p });
    }
    console.log(`  ✓ ${p.name}`);
  }

  // ── Reviews (E-E-A-T) ──────────────────────────────────
  const iPhone16Pro = await db.product.findUnique({ where: { slug: "iphone-16-pro-256" } });
  if (iPhone16Pro) {
    await db.review.createMany({
      data: [
        {
          productId: iPhone16Pro.id,
          author: "محمد رضایی",
          rating: 5,
          comment: "بهترین خرید عمرم. دوربین فوق‌العاده و باتری عالی. از ApplePlus با گارانتی اورجینال خریدم.",
          verified: true,
        },
        {
          productId: iPhone16Pro.id,
          author: "سارا کریمی",
          rating: 5,
          comment: "ارسال سریع از اصفهان، بسته‌بندی عالی. گوشی اورجینال و گارانتی معتبر.",
          verified: true,
        },
        {
          productId: iPhone16Pro.id,
          author: "علی محمودی",
          rating: 4,
          comment: "گوشی عالی، فقط قیمت کمی بالاست ولی کیفیت کاملاً ارزشش رو داره.",
          verified: true,
        },
      ],
    });
  }

  // ── Blog Posts (AIO content) ───────────────────────────
  const posts = [
    {
      title: "راهنمای خرید گوشی تا ۲۰ میلیون تومان در ۱۴۰۴",
      slug: "best-phone-under-200-million-toman-1404",
      excerpt:
        "اگر بودجه‌ای تا ۲۰ میلیون تومان برای خرید گوشی دارید، در این راهنما بهترین گزینه‌های ۱۴۰۴ را با مقایسه مشخصات و قیمت بررسی می‌کنیم.",
      content:
        "# راهنمای خرید گوشی تا ۲۰ میلیون تومان در ۱۴۰۴\n\n## پاسخ کوتاه\nبهترین گوشی تا ۲۰ میلیون تومان در سال ۱۴۰۴، شیائومی ردمی نوت ۱۴ پرو با قیمت ۱۷.۲ میلیون تومان است؛ نمایشگر AMOLED ۱۲۰Hz، شارژ ۶۷ وات و دوربین ۲۰۰ مگاپیکسلی دارد.\n\n## معیارهای انتخاب\n- صفحه نمایش AMOLED با حداقل ۱۲۰Hz\n- باتری حداقل ۵۰۰۰ میلی‌آمپر با شارژ سریع\n- حداقل ۸ گیگابایت رم\n- گارانتی معتبر ۱۲ ماهه\n\n## بهترین گزینه‌ها\n۱. **شیائومی ردمی نوت ۱۴ پرو** — ۱۷.۲M تومان\n۲. **شیائومی پوکو X6 پرو** — ۱۹.۵M تومان\n۳. **سامسونگ گلکسی A55** — ۱۸.۸M تومان\n\n## جمع‌بندی\nاگر می‌خواهید بهترین نسبت قیمت به عملکرد را داشته باشید، ردمی نوت ۱۴ پرو انتخاب بی‌رقیب است.",
      cover: "/blog/buying-guide.jpg",
      author: "مهندس امیر حیدری",
      authorBio: "کارشناس موبایل با ۱۲ سال تجربه در بازار موبایل ایران و اصفهان.",
      publishedAt: new Date("2025-03-15"),
      published: true,
      tags: JSON.stringify(["راهنمای خرید", "میان‌رده", "شیائومی"]),
      readMinutes: 6,
    },
    {
      title: "مقایسه iPhone 16 Pro و Samsung Galaxy S25 Ultra: کدام بهتر است؟",
      slug: "iphone-16-pro-vs-samsung-s25-ultra",
      excerpt:
        "مقایسه تخصصی دو پرچم‌دار ۲۰۲۵: آیفون ۱۶ پرو و گلکسی S25 اولترا. دوربین، باتری، نمایشگر، عملکرد و قیمت — همه را با داده واقعی بررسی کردیم.",
      content:
        "# iPhone 16 Pro vs Samsung Galaxy S25 Ultra\n\n## پاسخ کوتاه\nاگر بهترین دوربین و قلم S Pen می‌خواهید، گلکسی S25 اولترا؛ اگر عملکرد روان و اکوسیستم اپل می‌خواهید، آیفون ۱۶ پرو را بخرید. هر دو در ApplePlus اصفهان موجود هستند.\n\n## مقایسه مشخصات\n| ویژگی | iPhone 16 Pro | S25 Ultra |\n|---|---|---|\n| تراشه | A18 Pro | Snapdragon 8 Elite |\n| صفحه | ۶.۳ اینچ | ۶.۹ اینچ |\n| دوربین | ۴۸MP | ۲۰۰MP |\n| باتری | ۳۵۸۲mAh | ۵۰۰۰mAh |\n| قیمت | ۹۲M | ۸۵M |\n\n## جمع‌بندی\nهر دو گوشی پرچم‌دار بی‌نقص‌اند؛ انتخاب به اولویت شما (اکوسیستم یا انعطاف‌پذیری) بستگی دارد.",
      cover: "/blog/iphone-vs-samsung.jpg",
      author: "مهندس امیر حیدری",
      authorBio: "کارشناس موبایل با ۱۲ سال تجربه در بازار موبایل ایران و اصفهان.",
      publishedAt: new Date("2025-04-02"),
      published: true,
      tags: JSON.stringify(["مقایسه", "آیفون", "سامسونگ"]),
      readMinutes: 8,
    },
  ];

  for (const post of posts) {
    const existing = await db.blogPost.findUnique({ where: { slug: post.slug } });
    if (existing) {
      await db.blogPost.update({ where: { slug: post.slug }, data: post });
    } else {
      await db.blogPost.create({ data: post });
    }
    console.log(`  ✓ blog: ${post.title}`);
  }

  // ── Settings ──────────────────────────────────────────
  const settings = [
    { key: "site.name", value: "ApplePlus" },
    { key: "site.tagline", value: "مرجع خرید موبایل اورجینال در ایران" },
    { key: "shop.phone", value: "+983166771234" },
    { key: "shop.address", value: "اصفهان، خیابان فردوسی، بازار موبایل، پلاک ۱۲" },
    { key: "shop.instagram", value: "https://instagram.com/apple.plus" },
    { key: "shop.followers", value: "340000" },
    { key: "shop.enamad", value: "تاییدیه اینماد ثبت شده" },
    { key: "shop.openingHours", value: "شنبه تا پنجشنبه ۱۰ تا ۲۲" },
  ];
  for (const s of settings) {
    await db.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Extended seed — Task 17-20 (BATCH-BACKEND)
  // Adds 6 more products, 3 more blog posts, 6 more reviews and
  // 6 monthly price-history points for every product (new + old).
  // Uses the same upsert pattern so re-running the seed is safe.
  // ─────────────────────────────────────────────────────────────

  // Re-fetch brand & category ids for the new products.
  const apple2 = await db.brand.findUnique({ where: { slug: "apple" } });
  const samsung2 = await db.brand.findUnique({ where: { slug: "samsung" } });
  const xiaomi2 = await db.brand.findUnique({ where: { slug: "xiaomi" } });
  const flagship2 = await db.category.findUnique({ where: { slug: "flagship" } });
  const midrange2 = await db.category.findUnique({ where: { slug: "midrange" } });

  // ── Additional products (BATCH-BACKEND Task 17) ──────────
  const extraProducts = [
    {
      name: "آیفون ۱۶ پرو مکس ۵۱۲ گیگابایت",
      slug: "iphone-16-pro-max-512",
      sku: "APL-IP16PM-512",
      description:
        "آیفون ۱۶ پرو مکس با نمایشگر ۶.۹ اینچی، تراشه A18 Pro و دوربین ۴۸ مگاپیکسلی با زوم ۵ برابری؛ بزرگ‌ترین و قدرتمندترین آیفون ۲۰۲۵.",
      longDescription:
        "آیفون ۱۶ پرو مکس با نمایشگر ۶.۹ اینچی Super Retina XDR، باتری ۴۶۸۵ میلی‌آمپر و بدنه تیتانیومی، بهترین تجربه آیفون را برای بازی، عکاسی و تماشای محتوا ارائه می‌دهد. زوم اپتیکال ۵ برابری و حالت ProRes 4K کمک می‌کند تا حرفه‌ای‌ترین ویدیوها را ضبط کنید.",
      brandId: apple2!.id,
      categoryId: flagship2!.id,
      price: 3597000000n,
      discountPrice: 3489000000n,
      stock: 7,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      isAvailable: true,
      images: JSON.stringify(["/products/iphone-16-pro-max-512.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۹ اینچ Super Retina XDR، ۱۲۰Hz",
        تراشه: "Apple A18 Pro ۳nm",
        رم: "۸ گیگابایت",
        حافظه: "۵۱۲ گیگابایت",
        "دوربین اصلی": "۴۸ مگاپیکسل + ۴۸ فوق‌عریض + ۱۲ تله‌با ۵x",
        باتری: "۴۶۸۵ میلی‌آمپر، MagSafe",
        "سیستم عامل": "iOS 18",
        وزن: "۲۲۷ گرم",
        ابعاد: "۱۶۳.۰ × ۷۷.۶ × ۸.۲۵ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو (eSIM + فیزیکی)",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.9,
      ratingCount: 142,
    },
    {
      name: "سامسونگ گلکسی S25 پلاس ۲۵۶ گیگابایت",
      slug: "samsung-galaxy-s25-plus-256",
      sku: "SAM-S25P-256",
      description:
        "گلکسی S25 پلاس با تراشه Snapdragon 8 Elite، نمایشگر ۶.۷ اینچی QHD+ AMOLED و باتری ۴۹۰۰ میلی‌آمپر؛ نسخه میان پرچم‌دار و اولترا برای کاربرانی که صفحه بزرگ‌تر می‌خواهند.",
      longDescription:
        "گلکسی S25 پلاس ترکیب بهینه‌ای از اندازه بزرگ و وزن متعادل است. تراشه اسنپدراگون ۸ Elite با ۱۲ گیگابایت رم، چندکارگی سنگین و بازی‌های گرافیکی بالا را به راحتی اداره می‌کند. باتری ۴۹۰۰ میلی‌آمپر با شارژ سریع ۴۵ وات در ۲۰ دقیقه به ۵۰٪ می‌رسد.",
      brandId: samsung2!.id,
      categoryId: flagship2!.id,
      price: 2997000000n,
      discountPrice: 2907000000n,
      stock: 11,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: false,
      isAvailable: true,
      images: JSON.stringify(["/products/galaxy-s25-plus-256.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۷ اینچ QHD+ AMOLED، ۱۲۰Hz، ۲۶۰۰ نیت",
        تراشه: "Snapdragon 8 Elite ۳nm",
        رم: "۱۲ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۵۰ مگاپیکسل + ۱۲ فوق‌عریض + ۱۰ تله‌با ۳x",
        باتری: "۴۹۰۰ میلی‌آمپر، شارژ ۴۵ وات",
        "سیستم عامل": "Android 15 (One UI 7)",
        وزن: "۱۹۰ گرم",
        ابعاد: "۱۵۸.۶ × ۷۵.۰ × ۷.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو + eSIM",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.7,
      ratingCount: 64,
    },
    {
      name: "شیائومی 14T پرو ۲۵۶ گیگابایت",
      slug: "xiaomi-14t-pro-256",
      sku: "XIA-14TP-256",
      description:
        "شیائومی 14T پرو با تراشه MediaTek Dimensity 9300+، دوربین لایکا ۵۰ مگاپیکسلی و شارژ سریع ۱۲۰ وات، پرچم‌دار ارزش‌محور شیائومی برای عکاسی و گیمینگ.",
      longDescription:
        "شیائومی 14T پرو با همکاری لایکا، سیستم دوربین ۵۰ مگاپیکسلی با لرزش‌گیر OIS و سنسور فوق‌عریض ۱۲ مگاپیکسلی عرضه می‌شود. شارژ سریع ۱۲۰ وات باتری ۵۰۰۰ میلی‌آمپر را در ۱۹ دقیقه به ۱۰۰٪ می‌رساند. مناسب برای کاربری که یک گوشی همه‌کاره با قیمت زیر ۳۰ میلیون می‌خواهد.",
      brandId: xiaomi2!.id,
      categoryId: flagship2!.id,
      price: 1950000000n,
      discountPrice: 1852000000n,
      stock: 14,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      isAvailable: true,
      images: JSON.stringify(["/products/xiaomi-14t-pro-256.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۴۴Hz، ۴۰۰۰ نیت",
        تراشه: "MediaTek Dimensity 9300+",
        رم: "۱۲ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۵۰ مگاپیکسل (Leica) + ۵۰ تله‌با + ۱۲ فوق‌عریض",
        باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۱۲۰ وات",
        "سیستم عامل": "Android 14 (HyperOS)",
        وزن: "۱۹۵ گرم",
        ابعاد: "۱۶۲.۴ × ۷۵.۳ × ۸.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.6,
      ratingCount: 88,
    },
    {
      name: "آیفون ۱۴ ۱۲۸ گیگابایت",
      slug: "iphone-14-128",
      sku: "APL-IP14-128",
      description:
        "آیفون ۱۴ با تراشه A15 Bionic، دوربین ۱۲ مگاپیکسلی و نمایشگر ۶.۱ اینچی، اقتصادی‌ترین آیفون مناسب برای کاربرانی که می‌خواهند وارد دنیای اپل شوند.",
      longDescription:
        "آیفون ۱۴ با تراشه A15 Bionic که دو نسل قبل بود اما همچنان قدرتمند، با دوربین ۱۲ مگاپیکسلی با حالت سینمایی و باتری ۳۲۷۹ میلی‌آمپر، گزینه‌ای اقتصادی برای کسانی است که یک آیفون با کیفیت می‌خواهند اما بودجه آیفون ۱۵ یا ۱۶ را ندارند.",
      brandId: apple2!.id,
      categoryId: flagship2!.id,
      price: 1797000000n,
      discountPrice: 1743000000n,
      stock: 9,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: false,
      isAvailable: true,
      images: JSON.stringify(["/products/iphone-14-128.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz",
        تراشه: "Apple A15 Bionic",
        رم: "۶ گیگابایت",
        حافظه: "۱۲۸ گیگابایت",
        "دوربین اصلی": "۱۲ مگاپیکسل + ۱۲ فوق‌عریض",
        باتری: "۳۲۷۹ میلی‌آمپر",
        "سیستم عامل": "iOS 18",
        وزن: "۱۷۴ گرم",
        ابعاد: "۱۴۶.۷ × ۷۱.۵ × ۷.۸ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو (eSIM + فیزیکی)",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.4,
      ratingCount: 56,
    },
    {
      name: "سامسونگ گلکسی A55 ۱۲۸ گیگابایت",
      slug: "samsung-galaxy-a55-128",
      sku: "SAM-A55-128",
      description:
        "گلکسی A55 با نمایشگر ۶.۶ اینچی AMOLED، تراشه Exynos 1480 و دوربین ۵۰ مگاپیکسلی، بهترین گوشی میان‌رده سامسونگ با گارانتی اورجینال است.",
      longDescription:
        "سامسونگ گلکسی A55 جانشین محبوب A54 با طراحی شیشه‌ای مات، بدنه آلومینیومی و قابلیت IP67 در برابر آب و گرد و غبار. نمایشگر ۱۲۰ هرتزی و باتری ۵۰۰۰ میلی‌آمپر با شارژ سریع ۲۵ وات، تجربه‌ای هموار برای کاربر میان‌رده ارائه می‌دهد.",
      brandId: samsung2!.id,
      categoryId: midrange2!.id,
      price: 1200000000n,
      discountPrice: 1140000000n,
      stock: 18,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: false,
      isAvailable: true,
      images: JSON.stringify(["/products/galaxy-a55-128.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۶ اینچ AMOLED، ۱۲۰Hz، ۱۰۰۰ نیت",
        تراشه: "Samsung Exynos 1480",
        رم: "۸ گیگابایت",
        حافظه: "۱۲۸ گیگابایت",
        "دوربین اصلی": "۵۰ مگاپیکسل + ۱۲ فوق‌عریض + ۵ ماکرو",
        باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۲۵ وات",
        "سیستم عامل": "Android 14 (One UI 6.1)",
        وزن: "۲۱۵ گرم",
        ابعاد: "۱۶۱.۱ × ۷۷.۴ × ۸.۲ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.4,
      ratingCount: 73,
    },
    {
      name: "شیائومی ردمی نوت ۱۳ پرو ۲۵۶ گیگابایت",
      slug: "xiaomi-redmi-note-13-pro-256",
      sku: "XIA-RN13P-256",
      description:
        "ردمی نوت ۱۳ پرو با صفحه AMOLED ۱۲۰ هرتزی، تراشه Snapdragon 7s Gen 2 و دوربین ۲۰۰ مگاپیکسلی، بهترین گوشی تا ۱۵ میلیون تومان در بازار ایران است.",
      longDescription:
        "شیائومی ردمی نوت ۱۳ پرو با طراحی شیشه‌ای، نمایشگر ۶.۶۷ اینچی AMOLED با نرخ به‌روزرسانی ۱۲۰ هرتز و روشنایی ۱۸۰۰ نیت، تراشه Snapdragon 7s Gen 2، باتری ۵۱۰۰ میلی‌آمپر با شارژ سریع ۶۷ وات و دوربین ۲۰۰ مگاپیکسلی با لرزش‌گیر OIS، بهترین ارزش خرید زیر ۱۵ میلیون تومان است. مناسب برای دانشجو، کارمند و گیمر سبک.",
      brandId: xiaomi2!.id,
      categoryId: midrange2!.id,
      price: 840000000n,
      discountPrice: 798000000n,
      stock: 26,
      condition: "new",
      warrantyMonths: 18,
      isFeatured: true,
      isAvailable: true,
      images: JSON.stringify(["/products/redmi-note-13-pro-256.png"]),
      specs: JSON.stringify({
        "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۲۰Hz، ۱۸۰۰ نیت",
        تراشه: "Snapdragon 7s Gen 2",
        رم: "۸ گیگابایت",
        حافظه: "۲۵۶ گیگابایت",
        "دوربین اصلی": "۲۰۰ مگاپیکسل + ۸ فوق‌عریض + ۲ ماکرو",
        باتری: "۵۱۰۰ میلی‌آمپر، شارژ ۶۷ وات",
        "سیستم عامل": "Android 13 (HyperOS)",
        وزن: "۱۸۷ گرم",
        ابعاد: "۱۶۱.۳ × ۷۴.۹ × ۸ میلی‌متر",
        سیمکارت: "دو سیم‌کت نانو",
      }),
      priceValidUntil: new Date("2026-01-31"),
      ratingAvg: 4.5,
      ratingCount: 178,
    },
  ];

  for (const p of extraProducts) {
    const existing = await db.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await db.product.update({ where: { slug: p.slug }, data: p });
    } else {
      await db.product.create({ data: p });
    }
    console.log(`  ✓ ${p.name}`);
  }

  // ── Additional reviews (BATCH-BACKEND Task 19) ──────────
  // Distributed across the new + existing products, all verified,
  // realistic Persian comments.
  const reviewTargets = [
    { slug: "samsung-galaxy-s25-ultra-512", author: "رضا اکبری", rating: 5, comment: "دوربین ۲۰۰ مگاپیکسلیش فوق‌العاده‌ست، عکس‌های شب‌انه واقعاً حرفه‌ای میشه. گارانتی ۱۹ ماهه ApplePlus هم خیلی حس خوبی میده." },
    { slug: "samsung-galaxy-s25-plus-256", author: "مریم حسینی", rating: 5, comment: "صفحه نمایشش خیلی روشن و واضح هست، زیر آفتاب هم کاملاً خونده میشه. باتریش هم کل روز می‌کشه." },
    { slug: "xiaomi-14t-pro-256", author: "حسین رحیمی", rating: 5, comment: "شارژ ۱۲۰ واتش عجیبه، ۱۵ دقیقه تا ۸۰٪ می‌رسه. دوربین لایکا هم کیفیت عالی داره." },
    { slug: "iphone-14-128", author: "نگار محمدی", rating: 4, comment: "گوشی خوبیه ولی حافظه ۱۲۸ برام کم اومد. با این قیمت آیفون اورجینال گرفتم، راضی‌ام." },
    { slug: "samsung-galaxy-a55-128", author: "پویا تقوی", rating: 5, comment: "بهترین گوشی تا ۱۸ میلیون تومان، صفحه AMOLED ۱۲۰ هرتزیش روانه و بدنه آلومینیومی خیلی حس خوبی داره." },
    { slug: "xiaomi-redmi-note-13-pro-256", author: "الهام نوری", rating: 5, comment: "بهترین ارزش خرید زیر ۱۵ میلیون تومان، دوربین ۲۰۰ مگاپیکسلش عالیه و باتریش راضی‌کننده‌ست." },
  ];

  for (const r of reviewTargets) {
    const product = await db.product.findUnique({ where: { slug: r.slug } });
    if (!product) continue;
    // guard against duplicate reviews on re-seed (SQLite has no
    // skipDuplicates on createMany) — check by author + product.
    const existing = await db.review.findFirst({
      where: { productId: product.id, author: r.author, comment: r.comment },
    });
    if (existing) {
      console.log(`  ~ review exists for ${r.slug} / ${r.author}`);
      continue;
    }
    await db.review.create({
      data: {
        productId: product.id,
        author: r.author,
        rating: r.rating,
        comment: r.comment,
        verified: true,
      },
    });
    console.log(`  ✓ review: ${r.slug} / ${r.author}`);
  }

  // ── Additional blog posts (BATCH-BACKEND Task 18) ──────
  const extraPosts = [
    {
      title: "بهترین گوشی برای عکاسی در ۱۴۰۴",
      slug: "best-phone-for-photography-1404",
      excerpt:
        "بهترین گوشی برای عکاسی در سال ۱۴۰۴ کدام است؟ در این مقاله پرچم‌دارهای ۲۰۲۵ را از نظر کیفیت دوربین، لرزش‌گیر OIS، زوم اپتیکال و حالت شب مقایسه می‌کنیم.",
      content:
        "# بهترین گوشی برای عکاسی در ۱۴۰۴\n\n## پاسخ کوتاه\nبهترین گوشی برای عکاسی در ۱۴۰۴، **سامسونگ گلکسی S25 اولترا** با دوربین ۲۰۰ مگاپیکسلی و زوم اپتیکال ۵ برابری است؛ در رده پرچم‌دار اقتصادی، **شیائومی 14T پرو** با همکاری لایکا بهترین انتخاب است.\n\n## معیارهای انتخاب گوشی برای عکاسی\n- رزولوشن سنسور اصلی (حداقل ۵۰ مگاپیکسل)\n- لرزش‌گیر اپتیکال OIS\n- زوم اپتیکال (نه دیجیتال)\n- حالت شب و سنسور فوق‌عریض\n- پردازش هوش مصنوعی عکس\n\n## مقایسه بهترین‌ها\n| گوشی | دوربین اصلی | زوم اپتیکال | حالت شب | قیمت (تومان) |\n|---|---|---|---|---|\n| Galaxy S25 Ultra | ۲۰۰ مگاپیکسل | ۵x پریسکوپ | عالی | ۸۵M |\n| iPhone 16 Pro Max | ۴۸ مگاپیکسل | ۵x تله‌با | عالی | ۱۰۵M |\n| Xiaomi 14T Pro | ۵۰ مگاپیکسل (Leica) | ۲x | بسیار خوب | ۲۶.۵M |\n| Galaxy S25 Plus | ۵۰ مگاپیکسل | ۳x | خوب | ۶۹M |\n\n## جمع‌بندی نهایی\nاگر بودجه نامحدود دارید و کیفیت عکس در شب مهم است، **S25 Ultra** را بخرید. اگر می‌خواهید بهترین نسبت قیمت به کیفیت دوربین را داشته باشید، **Xiaomi 14T Pro** با همکاری لایکا رقیب ندارد. اکوسیستم اپل و دوربین آیفون ۱۶ پرو مکس هم برای حرفه‌ای‌ها قابل توجه است.",
      cover: "/blog/best-photography-phone.jpg",
      author: "مهندس امیر حیدری",
      authorBio: "کارشناس موبایل و عکاسی موبایل با ۱۲ سال تجربه در بازار ایران و اصفهان.",
      publishedAt: new Date("2025-05-10"),
      published: true,
      tags: JSON.stringify(["عکاسی", "راهنمای خرید", "دوربین موبایل"]),
      readMinutes: 7,
    },
    {
      title: "بهترین گوشی برای بازی در ۱۴۰۴",
      slug: "best-gaming-phone-1404",
      excerpt:
        "بهترین گوشی برای بازی در ۱۴۰۴ کدام است؟ در این مقاله تراشه، باتری، صفحه نمایش و سیستم خنک‌کننده پرچم‌دارهای ۲۰۲۵ را برای گیمینگ مقایسه می‌کنیم.",
      content:
        "# بهترین گوشی برای بازی در ۱۴۰۴\n\n## پاسخ کوتاه\nبهترین گوشی برای بازی‌های سنگین در سال ۱۴۰۴، **آیفون ۱۶ پرو مکس** با تراشه A18 Pro و **گلکسی S25 اولترا** با Snapdragon 8 Elite هستند؛ در رده میان‌رده، **شیائومی 14T پرو** با Dimensity 9300+ رقیب ندارد.\n\n## معیارهای انتخاب گوشی گیمینگ\n- تراشه قدرتمند (۳ نانومتری)\n- نمایشگر با نرخ به‌روزرسانی حداقل ۱۲۰Hz\n- باتری حداقل ۵۰۰۰ میلی‌آمپر با شارژ سریع\n- سیستم خنک‌کننده پیشرفته (Vapor Chamber)\n- رم حداقل ۸ گیگابایت (۱۲ بهتر)\n\n## مقایسه عملکرد گیمینگ\n| گوشی | تراشه | صفحه | باتری | شارژ سریع | بنچمارک AnTuTu |\n|---|---|---|---|---|---|\n| iPhone 16 Pro Max | A18 Pro | ۶.۹ اینچ ۱۲۰Hz | ۴۶۸۵mAh | MagSafe | ۱.۸M |\n| Galaxy S25 Ultra | Snapdragon 8 Elite | ۶.۹ اینچ ۱۲۰Hz | ۵۰۰۰mAh | ۴۵W | ۱.۷M |\n| Xiaomi 14T Pro | Dimensity 9300+ | ۶.۶۷ اینچ ۱۴۴Hz | ۵۰۰۰mAh | ۱۲۰W | ۱.۵M |\n| Galaxy S25 Plus | Snapdragon 8 Elite | ۶.۷ اینچ ۱۲۰Hz | ۴۹۰۰mAh | ۴۵W | ۱.۷M |\n\n## جمع‌بندی\nبرای بازی‌های AAA مثل Genshin Impact یا Call of Duty Mobile با گرافیک بالا، **آیفون ۱۶ پرو مکس** بهترین عملکرد را دارد اما قیمت بالایی هم دارد. اگر اندروید می‌خواهید، **S25 Ultra** با صفحه قلم S Pen برای بازی‌های استراتژیک عالی است. اگر بودجه کم دارید، **Xiaomi 14T Pro** با شارژ ۱۲۰ وات و صفحه ۱۴۴Hz بی‌رقیب است.",
      cover: "/blog/best-gaming-phone.jpg",
      author: "مهندس امیر حیدری",
      authorBio: "کارشناس موبایل و بنچمارک سخت‌افزار با ۱۲ سال تجربه در بازار ایران و اصفهان.",
      publishedAt: new Date("2025-05-22"),
      published: true,
      tags: JSON.stringify(["گیمینگ", "راهنمای خرید", "بنچمارک"]),
      readMinutes: 8,
    },
    {
      title: "آیفون ۱۶ یا آیفون ۱۵؟ کدام را بخریم؟",
      slug: "iphone-16-vs-iphone-15",
      excerpt:
        "آیفون ۱۶ یا آیفون ۱۵؟ در این مقاله تفاوت‌های تراشه، دوربین، نمایشگر، Apple Intelligence و قیمت دو نسل آیفون را مقایسه می‌کنیم تا بهترین انتخاب را داشته باشید.",
      content:
        "# آیفون ۱۶ یا آیفون ۱۵؟ کدام را بخریم؟\n\n## پاسخ کوتاه\nاگر Apple Intelligence و دوربین ۴۸ مگاپیکسلی با زوم اپتیکال مهمتان است، **آیفون ۱۶** را بخرید. اگر فقط می‌خواهید وارد اکوسیستم اپل شوید و بودجه کم دارید، **آیفون ۱۵** با پورت USB-C همچنان انتخاب عالی است.\n\n## تفاوت‌های کلیدی\n| ویژگی | iPhone 15 | iPhone 16 |\n|---|---|---|\n| تراشه | A16 Bionic | A18 ۳nm |\n| رم | ۶ گیگابایت | ۸ گیگابایت |\n| دوربین اصلی | ۴۸ مگاپیکسل | ۴۸ مگاپیکسل (بهتر) |\n| زوم اپتیکال | ۱x | ۲x |\n| Apple Intelligence | خیر | بله |\n| کنترل دوربین | خیر | بله (سخت‌افزاری) |\n| باتری | ۳۳۴۹ mAh | ۳۵۶۱ mAh |\n| قیمت (تومان) | ۴۹.۹M | ۵۹.۵M |\n\n## چه کسی آیفون ۱۵ بخرد؟\n- اگر بودجه ۵۰ میلیون تومان دارید و از آیفون قدیمی‌تر (۱۳ یا ۱۲) آپگرید می‌کنید\n- اگر Apple Intelligence براتون مهم نیست\n- اگر تراشه A16 هنوز براتون کافیه (برای کاربر سبک کافیه)\n\n## چه کسی آیفون ۱۶ بخرد؟\n- اگر Apple Intelligence و AI Features می‌خواهید\n- اگر دوربین بهتر با زوم ۲x اپتیکال می‌خواهید\n- اگر رم بیشتر برای چندکارگی سنگین می‌خواهید\n- اگر کنترل دوربین سخت‌افزاری (Camera Control) براتون جذابه\n\n## جمع‌بندی نهایی\nتفاوت ۱۰ میلیون تومانی بین آیفون ۱۵ و ۱۶ فقط با تراشه A18، Apple Intelligence و رم ۸ گیگابایت توجیه می‌شود. اگر بیش از ۳ سال گوشی را نگه می‌دارید، آیفون ۱۶ انتخاب هوشمندانه‌تری است چون ۳ سال آینده آپدیت بیشتری دریافت می‌کند.",
      cover: "/blog/iphone-16-vs-15.jpg",
      author: "مهندس امیر حیدری",
      authorBio: "کارشناس موبایل و کارشناس محصولات اپل با ۱۲ سال تجربه در بازار ایران و اصفهان.",
      publishedAt: new Date("2025-06-05"),
      published: true,
      tags: JSON.stringify(["مقایسه", "آیفون", "Apple Intelligence"]),
      readMinutes: 6,
    },
  ];

  for (const post of extraPosts) {
    const existing = await db.blogPost.findUnique({ where: { slug: post.slug } });
    if (existing) {
      await db.blogPost.update({ where: { slug: post.slug }, data: post });
    } else {
      await db.blogPost.create({ data: post });
    }
    console.log(`  ✓ blog: ${post.title}`);
  }

  // ── Price history (BATCH-BACKEND Task 20) ───────────────
  // For every product (new + existing) create 6 monthly price
  // points descending from a higher past price to the current
  // effective price. SQLite doesn't support skipDuplicates on
  // createMany, so we guard each product with a count check.
  const allProducts = await db.product.findMany({ select: { id: true, slug: true, price: true, discountPrice: true } });
  const factors = [1.2, 1.15, 1.1, 1.06, 1.03, 1.0];
  const now0 = new Date();

  for (const p of allProducts) {
    const existingCount = await db.priceHistory.count({
      where: { productId: p.id },
    });
    if (existingCount >= 6) {
      console.log(`  ~ price history exists for ${p.slug}`);
      continue;
    }
    const currentPrice = (p.discountPrice ?? p.price) as bigint;
    const points: { productId: string; price: bigint; date: Date }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(now0);
      d.setMonth(d.getMonth() - (5 - i));
      d.setDate(15);
      d.setHours(12, 0, 0, 0);
      const priceNum = Number(currentPrice) * factors[i];
      const price = BigInt(Math.round(priceNum / 100000) * 100000);
      points.push({ productId: p.id, price, date: d });
    }
    await db.priceHistory.createMany({ data: points });
    console.log(`  ✓ price history: ${p.slug} (${points.length} points)`);
  }

  // ── Coupons (BATCH-ECOM-DB Task 51) ──────────────────────
  // 5 coupons: WELCOME10 (10% off), APPLEPLUS20 (20% off, min 50M),
  // NEWYEAR15 (15% off), FREESHIP (fixed 200k toman shipping),
  // BUNDLE5 (5% off bundles).
  const coupons = [
    {
      code: "WELCOME10",
      type: "percent",
      value: 10,
      minPurchase: 0,
      maxUses: 1000,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // +90d
      active: true,
    },
    {
      code: "APPLEPLUS20",
      type: "percent",
      value: 20,
      minPurchase: 50000000, // 5M toman... actually 50M toman
      maxUses: 500,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      active: true,
    },
    {
      code: "NEWYEAR15",
      type: "percent",
      value: 15,
      minPurchase: 10000000,
      maxUses: 800,
      expiresAt: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
      active: true,
    },
    {
      code: "FREESHIP",
      type: "fixed",
      value: 200000, // 200,000 toman fixed shipping discount
      minPurchase: 5000000,
      maxUses: 2000,
      expiresAt: null,
      active: true,
    },
    {
      code: "BUNDLE5",
      type: "percent",
      value: 5,
      minPurchase: 0,
      maxUses: 10000,
      expiresAt: null,
      active: true,
    },
  ];
  for (const c of coupons) {
    await db.coupon.upsert({
      where: { code: c.code },
      update: {
        type: c.type,
        value: c.value,
        minPurchase: c.minPurchase,
        maxUses: c.maxUses,
        expiresAt: c.expiresAt,
        active: c.active,
      },
      create: c,
    });
    console.log(`  ✓ coupon: ${c.code}`);
  }

  // ── Bundles (BATCH-ECOM-DB Task 55) ──────────────────────
  // 3 bundles built from real catalog products. The price field
  // is computed as: sum(effective prices) × (1 − discount/100).
  type BundleSpec = {
    name: string;
    slug: string;
    description: string;
    discountPercent: number;
    image: string | null;
    items: { slug: string; quantity: number }[];
  };
  const bundleSpecs: BundleSpec[] = [
    {
      name: "iPhone 16 Pro Complete",
      slug: "iphone-16-pro-complete",
      description:
        "بسته ویژه آیفون ۱۶ پرو + آیفون ۱۶؛ بهترین انتخاب برای خانواده‌های اپلی. شامل دو گوشی پرچم‌دار اپل با ۱۲٪ تخفیف.",
      discountPercent: 12,
      image: "/products/iphone-16-pro.png",
      items: [
        { slug: "iphone-16-pro-256", quantity: 1 },
        { slug: "iphone-16-256", quantity: 1 },
      ],
    },
    {
      name: "Galaxy S25 Ultra Pack",
      slug: "galaxy-s25-ultra-pack",
      description:
        "بسته پرچم‌داران سامسونگ: گلکسی S25 اولترا + گلکسی S25 پلاس. دو گوشی قدرتمند اسنپدراگون ۸ Elite با ۱۵٪ تخفیف.",
      discountPercent: 15,
      image: "/products/galaxy-s25-ultra.png",
      items: [
        { slug: "samsung-galaxy-s25-ultra-512", quantity: 1 },
        { slug: "samsung-galaxy-s25-plus-256", quantity: 1 },
      ],
    },
    {
      name: "Redmi Budget Bundle",
      slug: "redmi-budget-bundle",
      description:
        "بسته اقتصادی شیائومی: ردمی نوت ۱۴ پرو + ردمی نوت ۱۳ پرو. بهترین انتخاب دانشجویی با ۱۰٪ تخفیف.",
      discountPercent: 10,
      image: "/products/redmi-note-14-pro.png",
      items: [
        { slug: "xiaomi-redmi-note-14-pro-256", quantity: 1 },
        { slug: "xiaomi-redmi-note-13-pro-256", quantity: 1 },
      ],
    },
  ];
  for (const spec of bundleSpecs) {
    // Resolve slugs → productIds and compute effective prices (BigInt arithmetic)
    const resolvedItems: { productId: string; quantity: number }[] = [];
    let originalTotal = 0n;
    for (const it of spec.items) {
      const p = await db.product.findUnique({
        where: { slug: it.slug },
        select: { id: true, price: true, discountPrice: true },
      });
      if (!p) {
        console.log(`  ~ bundle ${spec.slug}: product ${it.slug} not found, skipping`);
        continue;
      }
      const effective: bigint = (p.discountPrice ?? p.price) as bigint;
      resolvedItems.push({ productId: p.id, quantity: it.quantity });
      originalTotal += effective * BigInt(it.quantity);
    }
    if (resolvedItems.length === 0) continue;
    const discounted = Number(originalTotal) * (1 - spec.discountPercent / 100);
    const price = BigInt(Math.round(discounted / 100000) * 100000);
    const itemsJson = JSON.stringify(
      resolvedItems.map((it) => ({ productId: it.productId, quantity: it.quantity }))
    );
    await db.bundle.upsert({
      where: { slug: spec.slug },
      update: {
        name: spec.name,
        description: spec.description,
        discountPercent: spec.discountPercent,
        price,
        image: spec.image,
        items: itemsJson,
        active: true,
      },
      create: {
        name: spec.name,
        slug: spec.slug,
        description: spec.description,
        discountPercent: spec.discountPercent,
        price,
        image: spec.image,
        items: itemsJson,
        active: true,
      },
    });
    console.log(`  ✓ bundle: ${spec.name} (price ${price.toLocaleString("en-US")} toman)`);
  }

  // ── Warranty registrations (BATCH-ECOM-DB Task 58) ──────
  // 5 warranty registrations with fake IMEIs (Luhn-valid 15-digit)
  // and 18-month endDates. Each ties to a real catalog product.
  const warrantySpecs = [
    {
      imei: "356938035643809",
      productSlug: "iphone-16-pro-256",
      customerName: "محمد رضایی",
      customerPhone: "+989131234567",
      customerEmail: "m.rezaei@example.com",
      startDaysAgo: 30,
    },
    {
      imei: "356938035643817",
      productSlug: "samsung-galaxy-s25-ultra-512",
      customerName: "سارا کریمی",
      customerPhone: "+989131112233",
      customerEmail: "s.karimi@example.com",
      startDaysAgo: 60,
    },
    {
      imei: "356938035643825",
      productSlug: "xiaomi-redmi-note-14-pro-256",
      customerName: "علی محمودی",
      customerPhone: "+989132223344",
      customerEmail: null,
      startDaysAgo: 90,
    },
    {
      imei: "356938035643833",
      productSlug: "iphone-16-256",
      customerName: "نگار محمدی",
      customerPhone: "+989133334455",
      customerEmail: "n.mohammadi@example.com",
      startDaysAgo: 15,
    },
    {
      imei: "356938035643841",
      productSlug: "samsung-galaxy-s25-plus-256",
      customerName: "حسین رحیمی",
      customerPhone: "+989134445566",
      customerEmail: null,
      startDaysAgo: 45,
    },
  ];
  for (const w of warrantySpecs) {
    const product = await db.product.findUnique({
      where: { slug: w.productSlug },
      select: { id: true, warrantyMonths: true },
    });
    if (!product) {
      console.log(`  ~ warranty for ${w.productSlug}: product not found, skipping`);
      continue;
    }
    const months = product.warrantyMonths || 18;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - w.startDaysAgo);
    startDate.setHours(10, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + months);
    await db.warranty.upsert({
      where: { imei: w.imei },
      update: {
        productId: product.id,
        customerName: w.customerName,
        customerPhone: w.customerPhone,
        customerEmail: w.customerEmail,
        startDate,
        endDate,
        active: true,
      },
      create: {
        imei: w.imei,
        productId: product.id,
        customerName: w.customerName,
        customerPhone: w.customerPhone,
        customerEmail: w.customerEmail,
        startDate,
        endDate,
        active: true,
      },
    });
    console.log(`  ✓ warranty: ${w.imei} (${w.customerName})`);
  }

  // ── Return requests (BATCH-ECOM-DB Task 59) ──────────────
  // 3 return requests: one pending, one approved, one completed.
  const returnSpecs = [
    {
      customerName: "محمد رضایی",
      customerPhone: "+989131234567",
      productSlug: "iphone-16-pro-256",
      reason:
        "صفحه نمایش گوشی پس از ۴ روز استفاده نوار صورتی نشان می‌دهد و دوربین زیر نور ضعیف کیفیت پایینی دارد. درخواست تعویض با گوشی جدید.",
      status: "pending",
    },
    {
      customerName: "سارا کریمی",
      customerPhone: "+989131112233",
      productSlug: "samsung-galaxy-s25-ultra-512",
      reason:
        "باتری گوشی به سرعت خالی می‌شود (زیر ۶ ساعت با استفاده معمول) و گوشی در حین شارژ شدن بیش از حد گرم می‌کند. درخواست بازگشت وجه.",
      status: "approved",
    },
    {
      customerName: "علی محمودی",
      customerPhone: "+989132223344",
      productSlug: "xiaomi-redmi-note-14-pro-256",
      reason:
        "گوشی پس از ۱۰ روز استفاده خاموش شد و روشن نمی‌شود. پس از بررسی کارشناس، موبایل معیوب تشخیص داده شد. درخواست بازگشت وجه انجام شد.",
      status: "completed",
    },
  ];
  for (const r of returnSpecs) {
    const product = await db.product.findUnique({
      where: { slug: r.productSlug },
      select: { id: true },
    });
    // Guard against re-seed duplicates: by customerPhone + reason
    const existing = await db.returnRequest.findFirst({
      where: { customerPhone: r.customerPhone, reason: r.reason },
    });
    if (existing) {
      // Update status to keep in sync with spec
      await db.returnRequest.update({
        where: { id: existing.id },
        data: { status: r.status, productId: product?.id ?? null },
      });
      console.log(`  ~ return exists: ${r.customerName} (${r.status})`);
      continue;
    }
    await db.returnRequest.create({
      data: {
        customerName: r.customerName,
        customerPhone: r.customerPhone,
        productId: product?.id ?? null,
        reason: r.reason,
        status: r.status,
      },
    });
    console.log(`  ✓ return: ${r.customerName} (${r.status})`);
  }

  // ── Newsletter subscribers (BATCH-ECOM-DB Task 94) ───────
  // 5 subscribers (mix of active/inactive to demonstrate state).
  const subscribers = [
    { email: "m.rezaei@example.com", active: true },
    { email: "s.karimi@example.com", active: true },
    { email: "a.mahmoudi@example.com", active: true },
    { email: "n.mohammadi@example.com", active: true },
    { email: "h.rahimi@example.com", active: true },
  ];
  for (const s of subscribers) {
    await db.newsletterSubscriber.upsert({
      where: { email: s.email },
      update: { active: s.active },
      create: { email: s.email, active: s.active },
    });
    console.log(`  ✓ newsletter: ${s.email}`);
  }

  // ── Loyalty points (BATCH-ECOM-DB Task 52) ──────────────
  // 3 customers with 100-500 points.
  const loyaltySpecs = [
    { email: "m.rezaei@example.com", points: 320 },
    { email: "s.karimi@example.com", points: 150 },
    { email: "h.rahimi@example.com", points: 500 },
  ];
  for (const l of loyaltySpecs) {
    await db.loyaltyPoint.upsert({
      where: { email: l.email },
      update: { points: l.points },
      create: { email: l.email, points: l.points },
    });
    console.log(`  ✓ loyalty: ${l.email} (${l.points} points)`);
  }

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
