import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

/* ---------------------------------- stones --------------------------------- */
const STONES: {
  slug: string;
  name: string;
  color: string;
  color2: string;
  chakra: string;
  description: string;
}[] = [
  { slug: "amethyst", name: "آمیتیست", color: "#7e57c2", color2: "#4a2c7a", chakra: "چاکرای تاج", description: "آمیتیست نماد آرامش و هوش معنوی است؛ سنگی بنفش و باشکوه که برای سکون ذهن، خواب راحت و رشد معنوی شناخته می‌شود." },
  { slug: "amazonite", name: "آمازونیت", color: "#7fc4b8", color2: "#3e8f85", chakra: "چاکرای گلو", description: "آمازونیت سنگی فیروزه‌ای و آرامش‌بخش است که به تعادل عاطفی، صداقت در گفتار و هماهنگی روحیه کمک می‌کند." },
  { slug: "aventurine", name: "اونتورین", color: "#69b98a", color2: "#2e7d54", chakra: "چاکرای قلب", description: "اونتورین، سنگ شانس و فرصت است؛ سبز درخشانی که جذب انرژی مثبت، اعتماد به نفس و موفقیت را تقویت می‌کند." },
  { slug: "rose-quartz", name: "رزکوارتز", color: "#f2b8cd", color2: "#d47ba3", chakra: "چاکرای قلب", description: "رزکوارتز یا کوارتز صورتی، سنگ بی‌پایان عشق است؛ نماد مهربانی، بخشش و آرامش قلب." },
  { slug: "citrine", name: "سیترین", color: "#f0c94f", color2: "#c8921a", chakra: "چاکرای شبکه خورشیدی", description: "سیترین با رنگ طلایی خورشید، سنگ ثروت و موفقیت است؛ جذب برکت و انرژی خلاق." },
  { slug: "tiger-eye", name: "چشم ببر", color: "#c9903f", color2: "#8a5a1d", chakra: "چاکرای شبکه خورشیدی", description: "چشم ببر با درخشش ابریشمی خود، سنگ شجاعت و حفاظت است؛ برای تمرکز، اراده و عبور از ترس." },
  { slug: "jade", name: "یشم", color: "#5cae83", color2: "#2f7a52", chakra: "چاکرای قلب", description: "یشم سنگی آرامبخش و خوشیمن است؛ به کاهش استرس، تمرکز بهتر و کیفیت خواب کمک می‌کند." },
  { slug: "lapis", name: "لاجورد", color: "#3357a4", color2: "#1c3469", chakra: "چاکرای پیشانی", description: "لاجورد آسمان‌رنگ سنگ حکمت و آگاهی است؛ برای بیان احساسات، حافظه و شهود." },
  { slug: "obsidian", name: "آبسیدین", color: "#3a3640", color2: "#171519", chakra: "چاکرای ریشه", description: "آبسیدین سنگی آتشفشانی و محافظ قدرتمند است؛ انرژی‌های منفی را جذب و زمین‌گیری می‌کند." },
  { slug: "unakite", name: "اوناکیت", color: "#8fb98d", color2: "#d8939f", chakra: "چاکرای قلب", description: "اوناکیت با ترکیب سبز و صورتی، سنگ درمان عاطفی است؛ برای رهایی از خشم و تقویت احساسات مثبت." },
  { slug: "tourmaline-pink", name: "تورمالین صورتی", color: "#e08bb0", color2: "#b05a82", chakra: "چاکرای قلب", description: "تورمالین صورتی سنگ عشق و لطافت است؛ قلب را به عشق و شادی باز می‌کند." },
  { slug: "tourmaline-black", name: "تورمالین مشکی", color: "#3d3d45", color2: "#141418", chakra: "چاکرای ریشه", description: "تورمالین مشکی محافظ معروف در برابر انرژی منفی و استرس است." },
  { slug: "tourmaline-multi", name: "تورمالین چند رنگ", color: "#b9779d", color2: "#5f8d64", chakra: "همه چاکراها", description: "تورمالین چند رنگ با طیف‌های رنگین، سنگ تعادل همه چاکراها و شادی است." },
  { slug: "jasper", name: "جاسپر", color: "#c07856", color2: "#8a4f37", chakra: "چاکرای ریشه", description: "جاسپر سنگ تثبیت و حمایت است؛ آرامش زمینی و استقامت می‌دهد." },
  { slug: "sunstone", name: "سان استون", color: "#e89a5a", color2: "#c26322", chakra: "چاکرای شبکه خورشیدی", description: "سان استون با درخشش آفتابی، سنگ شادی و خوش‌بینی است؛ انرژی حیاتی و اعتماد به نفس می‌بخشد." },
  { slug: "selenite", name: "سلنایت", color: "#eef2f4", color2: "#c9d3d8", chakra: "چاکرای تاج", description: "سلنایت سنگ ماه و نور است؛ برای پاک‌سازی انرژی و آرامش عمیق." },
  { slug: "sodalite", name: "سودالیت", color: "#4a68a8", color2: "#2b4272", chakra: "چاکرای گلو", description: "سودالیت سنگ منطق و شهود است؛ برای تمرکز، مطالعه و ارتباط موثر." },
  { slug: "botswana-agate", name: "عقیق بوتسوانا", color: "#9d8896", color2: "#5d4d59", chakra: "چاکرای قلب", description: "عقیق بوتسوانا با نوارهای خاکستری و صورتی، سنگ ثبات و آرامش در بحران است." },
  { slug: "moss-agate", name: "عقیق خزه‌ای", color: "#a4bd93", color2: "#5f8156", chakra: "چاکرای قلب", description: "عقیق خزه‌ای سنگ طبیعت و تازگی است؛ برای رشد، سلامتی و آرامش." },
  { slug: "black-onyx", name: "عقیق مشکی", color: "#2e2d33", color2: "#101013", chakra: "چاکرای ریشه", description: "عقیق مشکی سنگ قدرت و حفاظت است؛ انرژی زمین‌گیرانه و پرتوان." },
  { slug: "fluorite", name: "فلوریت", color: "#7fc8a9", color2: "#8f7fd4", chakra: "چاکرای پیشانی", description: "فلوریت با طیف‌های سبز و بنفش، سنگ تمرکز و نظم ذهنی است." },
  { slug: "labradorite", name: "لابرادوریت", color: "#5f86a6", color2: "#2e4b6b", chakra: "چاکرای پیشانی", description: "لابرادوریت با درخشش شفق قطبی، سنگ جادو و شهود است؛ برای تغییر و خودشناسی." },
  { slug: "larimar", name: "لاروکیت", color: "#8fc4e0", color2: "#4a92b5", chakra: "چاکرای گلو", description: "لاروکیت با آبی آرامش، سنگ آرامش ذهن و ارتباط صادقانه است." },
  { slug: "moonstone", name: "مون استون", color: "#e8e4f2", color2: "#b8b0d8", chakra: "چاکرای تاج", description: "مون استون سنگ ماه و زنانگی است؛ برای شهود، انرژی جدید و آرامش احساسی." },
  { slug: "opal", name: "اپال", color: "#c4d7e8", color2: "#e8b8cf", chakra: "همه چاکراها", description: "اپال سنگ رنگین‌کمان و خلاقیت است؛ الهام‌بخش و پرانرژی." },
  { slug: "calcite", name: "کلسیت", color: "#f4d9a0", color2: "#d3ab61", chakra: "چاکرای شبکه خورشیدی", description: "کلسیت سنگی روشن برای انرژی، خوش‌بینی و یادگیری است." },
  { slug: "cherry-quartz", name: "چری کوارتز", color: "#e4606d", color2: "#b23140", chakra: "چاکرای قلب", description: "چری کوارتز با قرمز عاشقانه، سنگ انرژی عشق و شادی است." },
  { slug: "clear-quartz", name: "کوارتز شفاف", color: "#e9eef2", color2: "#bcccd6", chakra: "همه چاکراها", description: "کوارتز شفاف، کریستال قدرت است؛ انرژی را تقویت و متعادل می‌کند." },
  { slug: "pyrite", name: "پیریت", color: "#d4b24e", color2: "#8e6f1f", chakra: "چاکرای شبکه خورشیدی", description: "پیریت یا طلای احمق‌ها، سنگ فراوانی و ثروت است؛ نماد موفقیت." },
  { slug: "rhodonite", name: "رودونیت", color: "#d98a9c", color2: "#4a5568", chakra: "چاکرای قلب", description: "رودونیت با صورتی و مشکی، سنگ شفقت و بخشش است؛ التیام‌بخش زخم‌های عاطفی." },
  { slug: "carnelian", name: "کارنلین", color: "#d97b4f", color2: "#a34a26", chakra: "چاکرای شبکه خورشیدی", description: "کارنلین سنگ انرژی و حرارت است؛ شجاعت، انگیزه و خلاقیت می‌بخشد." },
  { slug: "opalite", name: "اپالیت", color: "#dfe9f2", color2: "#a8c0d4", chakra: "چاکرای پیشانی", description: "اپالیت شیشه‌ای مه‌آلود و آرام؛ سنگ شروع تازه و بهینه‌گری." },
  { slug: "strawberry-quartz", name: "کوارتز توت فرنگی", color: "#e77e8e", color2: "#c14f62", chakra: "چاکرای قلب", description: "کوارتز توت فرنگی با درخشش صورتی قرمز، سنگ عشق و شادی درون است." },
];

/* ---------------------------------- beads ----------------------------------- */
// beads for builder: stone beads by size/grade + accessory
function beadRows() {
  const rows: {
    name: string; size: number; grade: number; kind: string; price: number; color: string; color2: string; order: number;
  }[] = [];
  const gradeFactor: Record<number, number> = { 1: 1, 2: 1.6, 3: 2.4, 4: 3.5 };
  let order = 0;
  for (const s of STONES) {
    for (const size of [8, 6]) {
      for (const grade of [1, 2]) {
        rows.push({
          name: `${s.name} ${size} میل درجه ${grade}`,
          size,
          grade,
          kind: "stone",
          price: Math.round((size === 8 ? 45000 : 32000) * gradeFactor[grade]),
          color: s.color,
          color2: s.color2,
          order: order++,
        });
      }
    }
  }
  // accessory beads
  const acc: [string, string, string, number][] = [
    ["مهره نقره استرلینگ", "#e8ecef", "#9aa6ad", 90000],
    ["مهره استیل طلایی ساده", "#f2d493", "#b8904a", 45000],
    ["مهره استیل طلایی طرح ستاره", "#f2d493", "#b8904a", 55000],
    ["مهره استیل نقره‌ای حفره‌دار", "#dfe6ea", "#8d9aa3", 48000],
    ["چرم بسته‌بندی هدیه", "#a4713e", "#6b4a28", 60000],
  ];
  for (const [name, c1, c2, price] of acc) {
    rows.push({ name, size: 4, grade: 1, kind: "accessory", price, color: c1, color2: c2, order: order++ });
  }
  return rows;
}

/* ------------------------------- birth months ------------------------------- */
const BIRTH_MONTHS = [
  { slug: "farvardin", title: "فروردین", monthNo: 1, zodiac: "حمل", element: "آتش", stones: ["clear-quartz", "citrine"], traits: ["تازگی", "آغاز نو", "انرژی حیاتی", "شهود", "برکت", "امید"], description: "متولدین فروردین با سنگ کوارتز شفاف و سیترین هماهنگی دارند؛ سنگ‌هایی که انرژی آغاز، وضوح ذهن و برکت را مضاعف می‌کنند." },
  { slug: "ordibehesht", title: "اردیبهشت", monthNo: 2, zodiac: "ثور", element: "خاک", stones: ["rose-quartz", "aventurine"], traits: ["عشق", "آرامش", "وفاداری", "ثروت", "صبر", "زیبایی"], description: "متولدین اردیبهشت با رزکوارتز و اونتورین رفاه نفس دارند؛ سنگ‌هایی برای عشق، آرامش و جذب فراوانی." },
  { slug: "khordad", title: "خرداد", monthNo: 3, zodiac: "جوزا", element: "هوا", stones: ["moonstone", "larimar"], traits: ["هوش", "ارتباط", "شادی", "خلاقیت", "شهود", "سازگاری"], description: "متولدین خرداد با مون استون و لاروکیت همراه‌اند؛ سنگ‌هایی برای هوش زبانی، ارتباطات و آرامش ذهن پرتحرک." },
  { slug: "tir", title: "تیر", monthNo: 4, zodiac: "سرطان", element: "آب", stones: ["moonstone", "jasper"], traits: ["حساسیت", "احساسات", "حمایت", "خانه", "آرامش", "شهود"], description: "متولدین تیر با مون استون و جاسپر هم‌نواسازند؛ سنگ‌هایی برای آرامش احساسات، امنیت و مهربانی." },
  { slug: "mordad", title: "مرداد", monthNo: 5, zodiac: "اسد", element: "آتش", stones: ["sunstone", "tiger-eye"], traits: ["اعتماد به نفس", "درخشش", "رهبری", "شادی", "انرژی خورشیدی", "شکوه"], description: "متولدین مرداد با سان استون و چشم ببر می‌درخشند؛ سنگ‌هایی برای اقتدار، انرژی خورشیدی و اعتماد به نفس." },
  { slug: "shahrivar", title: "شهریور", monthNo: 6, zodiac: "سنبل", element: "خاک", stones: ["citrine", "moss-agate"], traits: ["دقت", "نظم", "سلامتی", "تحلیل", "عمل‌گرایی", "آرامش"], description: "متولدین شهریور با سیترین و عقیق خزه‌ای تعادل دارند؛ سنگ‌هایی برای تمرکز، سلامتی و آرامش ذهن تحلیل‌گر." },
  { slug: "mehr", title: "مهر", monthNo: 7, zodiac: "میزان", element: "هوا", stones: ["opal", "lapis"], traits: ["تعادل", "عدالت", "زیبایی", "هماهنگی", "هنر", "عشق"], description: "متولدین مهر با اپال و لاجورد هماهنگ‌اند؛ سنگ‌هایی برای تعادل، زیبایی‌شناسی و بیان هنرورانه." },
  { slug: "aban", title: "آبان", monthNo: 8, zodiac: "عقرب", element: "آب", stones: ["obsidian", "malachite"], traits: ["عمق", "اراده", "گذر", "شور", "محافظت", "ترانسفورماسیون"], description: "متولدین آبان با آبسیدین و تورمالین مشکی قدرتمندند؛ سنگ‌هایی برای حفاظت، عمق احساس و دگرگونی." },
  { slug: "azar", title: "آذر", monthNo: 9, zodiac: "قوس", element: "آتش", stones: ["lapis", "aventurine"], traits: ["اعتماد به نفس", "انرژی خورشیدی", "انرژی مثبت", "آرامش", "آگاهی", "استقامت", "انگیزه", "بخشش", "برکت", "بیان احساسات"], description: "متولدین آذر با لاجورد و اونتورین پرواز دارند؛ سنگ‌هایی برای آگاهی، خوش‌بینی، بیان احساسات و انرژی مثبت." },
  { slug: "dey", title: "دی", monthNo: 10, zodiac: "جدی", element: "خاک", stones: ["black-onyx", "obsidian"], traits: ["استقامت", "پشتکار", "زمین‌گیری", "محافظت", "اراده", "ثبات"], description: "متولدین دی با عقیق مشکی و آبسیدین ریشه‌دارند؛ سنگ‌هایی برای استقامت، محافظت و قدرت زمین." },
  { slug: "bahman", title: "بهمن", monthNo: 11, zodiac: "دلو", element: "هوا", stones: ["amethyst", "fluorite"], traits: ["خلاقیت", "آرامش", "شهود", "دوستی", "اندیشه", "حکمت"], description: "متولدین بهمن با آمیتیست و فلوریت آسمانی‌اند؛ سنگ‌هایی برای آرامش ذهن، خلاقیت و شهود." },
  { slug: "esfand", title: "اسفند", monthNo: 12, zodiac: "حوت", element: "آب", stones: ["amazonite", "aquamarine"], traits: ["آرامش", "رویا", "همدلی", "عشق", "شفقت", "هنر"], description: "متولدین اسفند با آمازونیت و مون استون آرامند؛ سنگ‌هایی برای همدلی، رویا و آرامش اقیانوسی." },
];

/* -------------------------------- categories -------------------------------- */
const CATEGORIES: { slug: string; title: string; kind: string; image?: string; icon?: string; isQuick?: boolean; order: number; description?: string }[] = [
  { slug: "bracelet-stone", title: "دستبند سنگی", kind: "category", image: "/images/cat-bracelet.png", isQuick: true, order: 1, description: "دستبندهای سنگ طبیعی از مهره‌های دست‌ساز" },
  { slug: "ring-stone", title: "رینگ تمام سنگ", kind: "category", image: "/images/cat-ring.png", isQuick: true, order: 2, description: "رینگ‌های تراش‌خورده از سنگ یکپارچه" },
  { slug: "pendant-stone", title: "آویز سنگ طبیعی", kind: "category", image: "/images/cat-pendant.png", isQuick: true, order: 3, description: "آویز و گردنبند سنگ‌های طبیعی" },
  { slug: "tumble-cut", title: "تراش تامبل", kind: "category", image: "/images/cat-tumble.png", isQuick: true, order: 4, description: "سنگ‌های گرد و صیقلی تامبل" },
  { slug: "raw-stone", title: "راف", kind: "category", image: "/images/cat-raw.png", isQuick: true, order: 5, description: "سنگ‌های خام و طبیعی" },
  { slug: "massage-stone", title: "ماساژور سنگی", kind: "category", image: "/images/cat-massage.png", isQuick: true, order: 6, description: "رولر و گواشای سنگی مراقبت پوست" },
  { slug: "roller-guasha-pack", title: "پک رولر و گواشا", kind: "category", order: 7 },
  { slug: "rosary", title: "تسبیح", kind: "category", image: "/images/p-rosary-onyx.png", order: 8 },
  { slug: "necklace", title: "گردنبند", kind: "category", image: "/images/p-necklace-sunstone.png", order: 9 },
  { slug: "decor", title: "دکوری", kind: "category", image: "/images/p-decor-butterfly.png", order: 10 },
  { slug: "carving", title: "کاروینگ", kind: "category", image: "/images/p-carving-cat.png", order: 11 },
  { slug: "sphere", title: "گوی", kind: "category", image: "/images/cat-tumble.png", order: 12 },
  { slug: "wide-bracelet", title: "دستبند پهن", kind: "category", order: 13 },
  { slug: "stone-mix", title: "ترکیب سنگ‌ها", kind: "category", order: 14 },
];

/* -------------------------------- properties -------------------------------- */
const PROPERTIES = [
  "آرامش", "عشق", "اعتماد به نفس", "انرژی مثبت", "محافظت", "ثروت و برکت", "شفابخش", "تمرکز", "خواب راحت", "حافظه",
  "شجاعت", "بخشش", "مهربانی", "قلب", "انرژی خورشیدی", "آگاهی", "استقامت", "انگیزه", "برکت", "بیان احساسات",
  "خوش‌بینی", "تعادل", "شهود", "خلاقیت", "شانس", "سلامتی", "زنانگی", "دگرگونی", "زمین‌گیری", "شادی",
].map((t, i) => ({
  slug: `prop-${i + 1}-${encodeURIComponent(t)}`.replace(/%/g, ""),
  title: t,
}));

/* --------------------------------- products --------------------------------- */
type P = {
  slug: string; title: string; price: number; comparePrice?: number; cat: string; stone?: string;
  images: string[]; isNew?: boolean; isFeatured?: boolean; isSample?: boolean; designConfig?: string;
  description?: string; props?: string[]; rating?: number; soldCount?: number; sizes?: number[];
};

const commonDesc = (stone: string) =>
  `${stone} از معدود سنگ‌هایی است که با دست تراش و پرداخت می‌شود. هر قطعه در کارگاه ما بازبینی، پولیش و درجه‌بندی می‌شود تا بالاترین کیفیت را دریافت کنید. رنگ و بافت سنگ طبیعی در هر قطعه کمی متفاوت است و همین، زیبایی و اصالت محصول شماست.`;

const SIZES_RING = [15, 16, 17, 18, 19, 20];

const PRODUCTS: P[] = [
  // gua sha & rollers
  { slug: "guasha-rose-quartz", title: "گواشا رز کوارتز", price: 860000, cat: "massage-stone", stone: "rose-quartz", images: ["/images/p-guasha-rose.png"], isFeatured: true, props: ["آرامش", "عشق", "قلب"], description: "گواشای رزکوارتز برای لیفت و درناژ صورت؛ سنگی خنک و لطیف که گردش خون را تقویت و تورم را کم می‌کند. " + commonDesc("رزکوارتز") },
  { slug: "guasha-amethyst", title: "گواشا آمیتیست", price: 1880000, cat: "massage-stone", stone: "amethyst", images: ["/images/p-guasha-amethyst.png"], isFeatured: true, props: ["آرامش", "خواب راحت"], description: "گواشای آمیتیست با رنگ بنفش عمیق و درخشش مخملی؛ ترکیبی از مراقبت پوست و آرامش ذهن. " + commonDesc("آمیتیست") },
  { slug: "guasha-quartz-clear", title: "گواشا کوارتز شفاف", price: 840000, cat: "massage-stone", stone: "clear-quartz", images: ["/images/p-guasha-clear.png"], isFeatured: true, props: ["انرژی مثبت", "تعادل"], description: "گواشای کوارتز شفاف با شفافیت کریستالی؛ برای روشن‌تر و شفاف‌تر شدن پوست. " + commonDesc("کوارتز شفاف") },
  { slug: "guasha-aventurine", title: "گواشا اونتورین", price: 840000, cat: "massage-stone", stone: "aventurine", images: ["/images/p-guasha-aventurine.png"], isFeatured: true, props: ["شانس", "سلامتی"], description: "گواشای اونتورین سبز و آرامش‌بخش؛ لطیف روی پوست و پر از انرژی مثبت. " + commonDesc("اونتورین") },
  { slug: "pack-roller-guasha-rose-quartz", title: "پک رولر و گواشا رز کوارتز (کوارتز صورتی)", price: 2880000, comparePrice: 3340000, cat: "roller-guasha-pack", stone: "rose-quartz", images: ["/images/p-pack-set.png", "/images/p-roller-rose.png", "/images/p-guasha-rose.png"], isFeatured: true, props: ["عشق", "آرامش"], description: "ست کامل رولر و گواشای رزکوارتز در جعبه هدیه؛ تجربه‌ای لوکس از مراقبت روزانه پوست. " + commonDesc("رزکوارتز") },
  { slug: "pack-roller-guasha-quartz-clear", title: "پک رولر و گواشا کوارتز شفاف", price: 2680000, comparePrice: 3100000, cat: "roller-guasha-pack", stone: "clear-quartz", images: ["/images/p-pack-set.png", "/images/p-roller-clear.png", "/images/p-guasha-clear.png"], props: ["انرژی مثبت"], description: "پک هدیه رولر و گواشای کوارتز شفاف؛ شفافیت و انرژی کریستالی برای روتین پوستی شما. " + commonDesc("کوارتز شفاف") },
  { slug: "pack-roller-guasha-aventurine", title: "پک رولر و گواشا اونتورین", price: 2680000, comparePrice: 3100000, cat: "roller-guasha-pack", stone: "aventurine", images: ["/images/p-pack-set.png", "/images/p-roller-aventurine.png", "/images/p-guasha-aventurine.png"], props: ["شانس", "سلامتی"], description: "پک رولر و گواشای اونتورین؛ سبز آرام طبیعت را به مراقبت پوست بیاورید. " + commonDesc("اونتورین") },
  { slug: "pack-roller-guasha-amethyst", title: "پک رولر و گواشا آمیتیست", price: 4580000, comparePrice: 5260000, cat: "roller-guasha-pack", stone: "amethyst", images: ["/images/p-pack-set.png", "/images/p-roller-amethyst.png", "/images/p-guasha-amethyst.png"], props: ["آرامش", "خواب راحت"], description: "پک لاکچری رولر و گواشای آمیتیست با قاب طلایی؛ سلطنتی‌ترین ست مراقبت پوست. " + commonDesc("آمیتیست") },
  { slug: "roller-rose-quartz", title: "رولر رز کوارتز (کوارتز صورتی)", price: 1480000, cat: "massage-stone", stone: "rose-quartz", images: ["/images/p-roller-rose.png"], isFeatured: true, props: ["عشق", "آرامش"], description: "رولر دوسر رزکوارتز با قاب فلزی؛ ماساژ صبحگاهی برای پوستی شاداب و سرزنده. " + commonDesc("رزکوارتز") },
  { slug: "roller-aventurine", title: "رولر اونتورین", price: 1480000, cat: "massage-stone", stone: "aventurine", images: ["/images/p-roller-aventurine.png"], props: ["شانس", "سلامتی"], description: "رولر اونتورین سبز با غلتش نرم؛ خنک و آرام برای هر صبح. " + commonDesc("اونتورین") },
  { slug: "roller-amethyst", title: "رولر آمیتیست", price: 1680000, cat: "massage-stone", stone: "amethyst", images: ["/images/p-roller-amethyst.png"], props: ["آرامش"], description: "رولر آمیتیست بنفش با درخشش مرواریدی؛ آرامش را به پوست و ذهن هدیه دهید. " + commonDesc("آمیتیست") },
  { slug: "roller-quartz-clear", title: "رولر کوارتز شفاف", price: 1480000, cat: "massage-stone", stone: "clear-quartz", images: ["/images/p-roller-clear.png"], props: ["انرژی مثبت"], description: "رولر کوارتز شفاف با دو سر شیشه‌ای خنک؛ برای روتین صبح و شب. " + commonDesc("کوارتز شفاف") },
  // rings
  { slug: "ring-stone-rose-quartz", title: "رینگ سنگ رز کوارتز (کوارتز صورتی)", price: 388000, cat: "ring-stone", stone: "rose-quartz", images: ["/images/p-ring-rosequartz.png"], sizes: SIZES_RING, isFeatured: true, props: ["عشق", "آرامش", "قلب"], description: "رینگ تمام‌سنگ رزکوارتز، یکپارچه و پرداخت‌شده؛ نرمی صورتی روی دست شما. " + commonDesc("رزکوارتز") },
  { slug: "ring-stone-aventurine", title: "رینگ سنگ اونتورین", price: 388000, cat: "ring-stone", stone: "aventurine", images: ["/images/p-ring-aventurine.png"], sizes: SIZES_RING, isFeatured: true, props: ["شانس", "سلامتی"], description: "رینگ تمام‌سنگ اونتورین؛ سبز روشن امید و شانس. " + commonDesc("اونتورین") },
  { slug: "ring-stone-jade", title: "رینگ سنگی یشم", price: 388000, cat: "ring-stone", stone: "jade", images: ["/images/p-ring-jade.png"], sizes: SIZES_RING, props: ["سلامتی", "خوش‌بینی"], description: "رینگ یشم با سبز عمیق و آرام؛ سمبل خوش‌یمنی و حکمت. " + commonDesc("یشم") },
  { slug: "ring-labradorite", title: "رینگ سنگ لابرادوریت", price: 388000, cat: "ring-stone", stone: "labradorite", images: ["/images/p-ring-labradorite.png"], sizes: SIZES_RING, props: ["شهود", "دگرگونی"], description: "رینگ لابرادوریت با درخشش آبی-سبز رازآلود؛ هر زاویه یک رنگ. " + commonDesc("لابرادوریت") },
  { slug: "ring-unakite", title: "رینگ سنگ اوناکیت", price: 388000, cat: "ring-stone", stone: "unakite", images: ["/images/p-ring-unakite.png"], sizes: SIZES_RING, props: ["تعادل", "آرامش"], description: "رینگ اوناکیت با ترکیب سبز و صورتی؛ شاعرانه و متعادل. " + commonDesc("اوناکیت") },
  { slug: "ring-amethyst", title: "رینگ سنگی آمیتیست", price: 488000, cat: "ring-stone", stone: "amethyst", images: ["/images/p-ring-amethyst.png"], sizes: SIZES_RING, props: ["آرامش", "خواب راحت"], description: "رینگ تمام‌سنگ آمیتیست؛ بنفش سلطنتی برای آرامش روزمره. " + commonDesc("آمیتیست") },
  { slug: "ring-tiger-eye", title: "رینگ سنگی چشم ببر", price: 388000, cat: "ring-stone", stone: "tiger-eye", images: ["/images/p-ring-tigereye.png"], sizes: SIZES_RING, props: ["شجاعت", "تمرکز"], description: "رینگ چشم ببر با موج ابریشمی طلایی؛ قوی و کلاسیک. " + commonDesc("چشم ببر") },
  { slug: "ring-lapis", title: "رینگ سنگ لاجورد", price: 488000, cat: "ring-stone", stone: "lapis", images: ["/images/p-ring-lapis.png"], sizes: SIZES_RING, props: ["آگاهی", "بیان احساسات"], description: "رینگ لاجورد با آبی لاجوردی و ذره‌های طلایی پیریت؛ افسانه‌ای و باشکوه. " + commonDesc("لاجورد") },
  { slug: "ring-calcite", title: "رینگ سنگ کلسیت", price: 388000, cat: "ring-stone", stone: "calcite", images: ["/images/p-ring-carnelian.png"], sizes: SIZES_RING, props: ["خوش‌بینی", "انرژی"], description: "رینگ کلسیت عسلی؛ گرم و درخشان برای شروع هر روز. " + commonDesc("کلسیت") },
  { slug: "ring-opalite", title: "رینگ سنگی اپالیت", price: 388000, cat: "ring-stone", stone: "opalite", images: ["/images/p-ring-mossagate.png"], sizes: SIZES_RING, isNew: true, props: ["آرامش"], description: "رینگ اپالیت با شیشه مه‌آلود درخشان؛ ملایم و امروزی. " + commonDesc("اپالیت") },
  { slug: "ring-carnelian", title: "رینگ سنگی عقیق کارنلین", price: 448000, cat: "ring-stone", stone: "carnelian", images: ["/images/p-ring-carnelian.png"], sizes: SIZES_RING, isNew: true, props: ["انگیزه", "شجاعت"], description: "رینگ کارنلین با نارنجی آتشین؛ پرانرژی و گرم. " + commonDesc("کارنلین") },
  { slug: "ring-rhodonite", title: "رینگ سنگی رودونیت", price: 388000, cat: "ring-stone", stone: "rhodonite", images: ["/images/p-ring-unakite.png"], sizes: SIZES_RING, isNew: true, props: ["بخشش", "قلب"], description: "رینگ رودونیت با صورتی خاکستری؛ سنگ شفقت روی دست شما. " + commonDesc("رودونیت") },
  { slug: "ring-moss-agate", title: "رینگ عقیق خزه‌ای", price: 388000, cat: "ring-stone", stone: "moss-agate", images: ["/images/p-ring-mossagate.png"], sizes: SIZES_RING, isNew: true, props: ["رشد", "سلامتی"], description: "رینگ عقیق خزه‌ای با نقش‌های سبز در شیشه‌ای سفید؛ تازه و طبیعی. " + commonDesc("عقیق خزه‌ای") },
  // new arrivals / decor / carving / bracelets
  { slug: "bracelet-chips-wealth", title: "دستبند چیپسی ثروت", price: 780000, cat: "bracelet-stone", stone: "pyrite", images: ["/images/p-bracelet-chips.png"], isNew: true, isFeatured: true, props: ["ثروت و برکت", "شانس"], description: "دستبند چیپسی با ترکیب پیریت و سنگ‌های طلایی؛ برای جذب فراوانی و ثروت. " + commonDesc("پیریت") },
  { slug: "bracelet-tumble-7chakra", title: "دستبند تامبلی هفت چاکرا", price: 680000, cat: "bracelet-stone", images: ["/images/p-bracelet-chakra.png"], isNew: true, isFeatured: true, props: ["تعادل", "انرژی مثبت"], description: "دستبند تامبلی با هفت سنگ چاکرا؛ تعادل کامل انرژی در مچ شما." },
  { slug: "bracelet-amethyst-8mm", title: "دستبند آمیتیست ۸ میل درجه ۱", price: 980000, cat: "bracelet-stone", stone: "amethyst", images: ["/images/p-bracelet-amethyst.png"], isFeatured: true, props: ["آرامش", "تمرکز"], description: "دستبند آمیتیست بنفش با مهره‌های ۸ میل درجه یک؛ آرامش ذهن و خواب راحت. " + commonDesc("آمیتیست") },
  { slug: "bracelet-obsidian-8mm", title: "دستبند آبسیدین ۸ میل", price: 520000, cat: "bracelet-stone", stone: "obsidian", images: ["/images/p-bracelet-obsidian.png"], props: ["محافظت", "زمین‌گیری"], description: "دستبند آبسیدین مات با مهره‌های مشکی براق؛ سنگ محافظ در برابر انرژی منفی. " + commonDesc("آبسیدین") },
  { slug: "bracelet-tigereye-8mm", title: "دستبند چشم ببر ۸ میل", price: 680000, cat: "bracelet-stone", stone: "tiger-eye", images: ["/images/p-bracelet-tigereye.png"], isFeatured: true, props: ["شجاعت", "تمرکز"], description: "دستبند چشم ببر با درخشش ابریشمی طلایی؛ انرژی، اراده و تمرکز. " + commonDesc("چشم ببر") },
  { slug: "bracelet-rosequartz-8mm", title: "دستبند رزکوارتز ۸ میل درجه ۱", price: 720000, cat: "bracelet-stone", stone: "rose-quartz", images: ["/images/p-bracelet-rosequartz.png"], isFeatured: true, props: ["عشق", "آرامش"], description: "دستبند رزکوارتز صورتی لطیف؛ سنگ عشق و مهربانی روی مچ شما. " + commonDesc("رزکوارتز") },
  { slug: "bracelet-lapis-8mm", title: "دستبند لاجورد ۸ میل درجه ۱", price: 1150000, cat: "bracelet-stone", stone: "lapis", images: ["/images/p-bracelet-lapis.png"], props: ["آگاهی", "بیان احساسات"], description: "دستبند لاجورد آبی نفیس با ذره‌های طلایی پیریت؛ حکمت و اعتماد به نفس. " + commonDesc("لاجورد") },
  { slug: "bracelet-unakite-8mm", title: "دستبند اوناکیت ۸ میل", price: 580000, cat: "bracelet-stone", stone: "unakite", images: ["/images/p-bracelet-unakite.png"], props: ["تعادل عاطفی"], description: "دستبند اوناکیت با نقش‌های سبز و صورتی؛ متعادل‌کننده احساسات. " + commonDesc("اوناکیت") },
  { slug: "bracelet-mossagate-8mm", title: "دستبند عقیق خزه‌ای ۸ میل", price: 620000, cat: "bracelet-stone", stone: "moss-agate", images: ["/images/p-bracelet-mossagate.png"], isNew: true, props: ["رشد", "سلامتی"], description: "دستبند عقیق خزه‌ای شفاف با نقش‌های سبز طبیعت؛ آرامش و تازگی. " + commonDesc("عقیق خزه‌ای") },
  { slug: "bracelet-carnelian-8mm", title: "دستبند کارنلین ۸ میل", price: 560000, cat: "bracelet-stone", stone: "carnelian", images: ["/images/p-bracelet-carnelian.png"], isNew: true, props: ["انگیزه", "شجاعت"], description: "دستبند کارنلین نارنجی آتشین؛ انرژی، خلاقیت و اعتماد به نفس. " + commonDesc("کارنلین") },
  { slug: "pendant-amethyst-raw", title: "آویز آمیتیست خام با زنجیر نقره", price: 890000, cat: "pendant-stone", stone: "amethyst", images: ["/images/p-pendant-amethyst.png"], isNew: true, props: ["آرامش", "شهود"], description: "آویز کریستال خام آمیتیست با زنجیر استیل نقره‌ای؛ ریزبینانه و متمایز. " + commonDesc("آمیتیست") },
  { slug: "pendant-lapis", title: "آویز لاجورد اشکی", price: 760000, cat: "pendant-stone", stone: "lapis", images: ["/images/p-pendant-lapis.png"], props: ["آگاهی", "بیان"], description: "آویز اشکی لاجورد با بند چرم؛ ساده، رازآلود و کلاسیک. " + commonDesc("لاجورد") },
  { slug: "pendant-labradorite", title: "آویز لابرادوریت", price: 980000, cat: "pendant-stone", stone: "labradorite", images: ["/images/p-pendant-labradorite.png"], isNew: true, props: ["شهود", "دگرگونی"], description: "آویز لابرادوریت با درخشش آبی شفق قطبی؛ هر زاویه یک رنگ. " + commonDesc("لابرادوریت") },
  { slug: "decor-butterfly", title: "دکور طرح پروانه", price: 22500000, cat: "decor", images: ["/images/p-decor-butterfly.png"], isNew: true, props: ["زیبایی"], description: "دکور سنگی طرح پروانه؛ شاهکار کارگاه سنگ‌تراشی ما برای میز و دکور شما." },
  { slug: "decor-moon", title: "دکوری تراش ماه", price: 20000000, cat: "decor", stone: "selenite", images: ["/images/p-decor-moon.png"], isNew: true, props: ["آرامش"], description: "دکوری هلال ماه تراش‌خورده از سنگ؛ نور و آرامش برای خانه شما." },
  { slug: "carving-cat", title: "کاروینگ گربه سنگ طبیعی", price: 2780000, cat: "carving", images: ["/images/p-carving-cat.png"], isNew: true, props: ["شادی"], description: "گربه‌ی بامزه تراش‌خورده از سنگ طبیعی؛ همراه جذاب میز کارتان." },
  { slug: "carving-turtle", title: "کاروینگ لاکپشت سنگ طبیعی", price: 2880000, cat: "carving", images: ["/images/p-carving-turtle.png"], isNew: true, props: ["استقامت", "سلامتی"], description: "لاکپشت سنگی؛ نماد طول عمر و استقامت در فرهنگ‌های کهن." },
  { slug: "carving-rabbit", title: "کاروینگ خرگوش سنگ طبیعی", price: 2580000, cat: "carving", images: ["/images/p-carving-rabbit.png"], isNew: true, props: ["خوش‌بینی"], description: "خرگوش کوچک سنگی؛ نماد خوش‌یمنی و پویایی." },
  { slug: "carving-fox", title: "کاروینگ روباه سنگ طبیعی", price: 2880000, cat: "carving", images: ["/images/p-carving-fox.png"], isNew: true, props: ["هوش"], description: "روباه سنگی تراش‌خورده؛ باهوش و سرگرم‌کننده برای دکور." },
  { slug: "sphere-moon", title: "گوی تراش ماه", price: 3450000, cat: "sphere", stone: "moonstone", images: ["/images/p-sphere-mossagate.png"], props: ["زنانگی", "شهود"], description: "گوی سنگی تراش ماه؛ درخششی ماه‌گون برای دکور." },
  { slug: "sphere-mossagate", title: "گوی عقیق خزه‌ای", price: 2980000, cat: "sphere", stone: "moss-agate", images: ["/images/p-sphere-mossagate.png"], isNew: true, props: ["آرامش", "رشد"], description: "گوی صیقلی عقیق خزه‌ای با دنیای سبز درونش؛ جادوى طبیعت روی میز شما. " + commonDesc("عقیق خزه‌ای") },
  { slug: "tumble-mix", title: "پک تامبل سنگ‌های متنوع", price: 450000, cat: "tumble-cut", images: ["/images/p-tumble-mix.png"], props: ["آرامش"], description: "پکی پنج‌تایی از سنگ‌های تامبل صیقلی؛ برای شروع دنیای سنگ‌های طبیعی." },
  { slug: "tumble-amethyst", title: "تامبل آمیتیست (تکی)", price: 120000, cat: "tumble-cut", stone: "amethyst", images: ["/images/p-tumble-amethyst.png"], props: ["آرامش"], description: "سنگ تامبل آمیتیست صیقلی؛ همراه کوچک آرامش برای جیب یا میز شما. " + commonDesc("آمیتیست") },
  { slug: "tumble-clear-quartz", title: "تامبل کوارتز شفاف (تکی)", price: 95000, cat: "tumble-cut", stone: "clear-quartz", images: ["/images/p-tumble-clear.png"], props: ["انرژی", "تعادل"], description: "سنگ تامبل کوارتز شفاف؛ کریستالی شفاف برای تقویت انرژی. " + commonDesc("کوارتز شفاف") },
  { slug: "raw-rosequartz", title: "راف رزکوارتز", price: 1450000, cat: "raw-stone", stone: "rose-quartz", images: ["/images/p-raw-rosequartz.png"], isNew: true, props: ["عشق", "آرامش"], description: "توده خام رزکوارتز صورتی؛ انرژی عشق در خالص‌ترین شکلش. " + commonDesc("رزکوارتز") },
  { slug: "raw-labradorite", title: "راف لابرادوریت", price: 1850000, cat: "raw-stone", stone: "labradorite", images: ["/images/p-raw-labradorite.png"], isNew: true, props: ["شهود", "دگرگونی"], description: "راف لابرادوریت با صفحه صیقلی و درخشش آبی؛ جادوی قطب شمال. " + commonDesc("لابرادوریت") },
  { slug: "raw-amethyst-geode", title: "راف ژئود آمیتیست", price: 5600000, cat: "raw-stone", stone: "amethyst", images: ["/images/cat-raw.png"], isFeatured: true, props: ["آرامش", "انرژی مثبت"], description: "ژئود خام آمیتیست با کریستال‌های بنفش؛ قلب تپنده هر دکور." },
  { slug: "necklace-sunstone-amazonite", title: "گردنبند سان استون و آمازونیت ۸ میل درجه ۱", price: 4530000, cat: "necklace", stone: "sunstone", images: ["/images/p-necklace-sunstone.png"], isSample: true, props: ["انرژی خورشیدی", "آرامش"], description: "گردنبند ترکیبی سان استون و آمازونیت؛ گرمای خورشید و آرامش دریا. " + commonDesc("سان استون") },
  { slug: "necklace-sunstone-obsidian", title: "گردنبند سان استون و آبسیدین شاینی", price: 3585000, cat: "necklace", stone: "sunstone", images: ["/images/p-necklace-sunstone.png"], isSample: true, props: ["انرژی خورشیدی", "محافظت"], description: "گردنبند سان استون و آبسیدین شاینی؛ تعادل نور و سایه. " + commonDesc("سان استون") },
  { slug: "rosary-aventurine-amethyst", title: "تسبیح اونتورین تیره و آمیتیست ۸ میل درجه ۳", price: 1560000, cat: "rosary", stone: "aventurine", images: ["/images/p-rosary-onyx.png"], isSample: true, props: ["آرامش", "آگاهی"], description: "تسبیح ۱۰۲ مهره اونتورین تیره با آمیتیست؛ همراه لحظات ذکر و آرامش." },
  { slug: "rosary-rosequartz-onyx", title: "تسبیح رزکوارتز ساده ۸ میل درجه ۱ و عقیق مشکی", price: 1325000, cat: "rosary", stone: "rose-quartz", images: ["/images/p-rosary-onyx.png"], isSample: true, props: ["عشق", "محافظت"], description: "تسبیح رزکوارتز و عقیق مشکی؛ لطافت و قدرت در یک دست." },
  { slug: "rosary-onyx-botswana", title: "تسبیح عقیق مشکی و عقیق بوتسوانا", price: 1540000, cat: "rosary", stone: "black-onyx", images: ["/images/p-rosary-onyx.png"], isSample: true, props: ["محافظت", "استقامت"], description: "تسبیح عقیق مشکی با مهره‌های عقیق بوتسوانا؛ کلاسیک و باوقار." },
];

/* builder samples (نمونه‌کارهای ساخته‌شده) with design configs */
function makeDesign(type: string, beadNames: { n: string; s: number; c: string; c2: string; p: number }[], thread = "#334e46") {
  const beads = beadNames.map((b, i) => ({ id: `seed${i}`, name: b.n, size: b.s, color: b.c, color2: b.c2, price: b.p }));
  const total = beads.reduce((s, b) => s + b.price, 0);
  return JSON.stringify({ type, style: "single", thread, beads });
}

const BEAD_PRICES: Record<string, { c: string; c2: string; p8: number }> = {
  "آمیتیست": { c: "#7e57c2", c2: "#4a2c7a", p8: 70000 },
  "آمازونیت": { c: "#7fc4b8", c2: "#3e8f85", p8: 115000 },
  "اونتورین": { c: "#69b98a", c2: "#2e7d54", p8: 45000 },
  "رزکوارتز": { c: "#f2b8cd", c2: "#d47ba3", p8: 45000 },
  "سیترین": { c: "#f0c94f", c2: "#c8921a", p8: 140000 },
  "چشم ببر": { c: "#c9903f", c2: "#8a5a1d", p8: 45000 },
  "یشم": { c: "#5cae83", c2: "#2f7a52", p8: 180000 },
  "لاجورد": { c: "#3357a4", c2: "#1c3469", p8: 77000 },
  "آبسیدین": { c: "#3a3640", c2: "#171519", p8: 45000 },
  "اوناکیت": { c: "#8fb98d", c2: "#d8939f", p8: 45000 },
  "تورمالین": { c: "#b9779d", c2: "#5f8d64", p8: 200000 },
  "جاسپر": { c: "#c07856", c2: "#8a4f37", p8: 45000 },
  "سان استون": { c: "#e89a5a", c2: "#c26322", p8: 270000 },
  "سلنایت": { c: "#eef2f4", c2: "#c9d3d8", p8: 45000 },
  "سودالیت": { c: "#4a68a8", c2: "#2b4272", p8: 45000 },
  "عقیق بوتسوانا": { c: "#9d8896", c2: "#5d4d59", p8: 45000 },
  "عقیق خزه‌ای": { c: "#a4bd93", c2: "#5f8156", p8: 45000 },
  "عقیق مشکی": { c: "#2e2d33", c2: "#101013", p8: 45000 },
  "فلوریت": { c: "#7fc8a9", c2: "#8f7fd4", p8: 105000 },
  "لابرادوریت": { c: "#5f86a6", c2: "#2e4b6b", p8: 450000 },
  "لاروکیت": { c: "#8fc4e0", c2: "#4a92b5", p8: 500000 },
  "مون استون": { c: "#e8e4f2", c2: "#b8b0d8", p8: 70000 },
  "پیریت": { c: "#d4b24e", c2: "#8e6f1f", p8: 100000 },
};

const SAMPLES: { slug: string; title: string; price: number; type: string; pattern: string[] }[] = [
  { slug: "sample-7chakra", title: "دستبند هفت چاکرا", price: 210000, type: "bracelet", pattern: ["قرمز چاکرا", "نارنجی چاکرا", "زرد چاکرا", "سبز چاکرا", "آبی چاکرا", "نیلی چاکرا", "بنفش چاکرا"] },
  { slug: "sample-fluorite-moonstone", title: "دستبند فلوریت ۸ میل درجه ۱ و مون استون ۸ میل درجه ۱", price: 1770000, type: "bracelet", pattern: ["فلوریت", "مون استون", "فلوریت", "مون استون"] },
  { slug: "sample-amazonite-larimar", title: "دستبند آمازونیت ۸ میل درجه ۳ و لاروکیت", price: 345000, type: "bracelet", pattern: ["آمازونیت", "لاروکیت", "آمازونیت", "لاروکیت"] },
  { slug: "sample-lapis", title: "دستبند لاجورد ۸ میل درجه ۲ و لاجورد ۸ میل درجه ۱", price: 1515000, type: "bracelet", pattern: ["لاجورد", "لاجورد", "لاجورد"] },
  { slug: "sample-citrine-rose", title: "دستبند سیترین ۸ میل درجه ۲ و رزکوارتز ماداگاسکار تیره", price: 1410000, type: "bracelet", pattern: ["سیترین", "رزکوارتز", "سیترین", "رزکوارتز"] },
  { slug: "sample-rose-aventurine", title: "دستبند رزکوارتز ساده ۸ میل درجه ۱ و اونتورین تیره", price: 705000, type: "bracelet", pattern: ["رزکوارتز", "اونتورین", "رزکوارتز", "اونتورین"] },
  { slug: "sample-sunstone-pyrite", title: "دستبند سان استون و پیریت", price: 1335000, type: "bracelet", pattern: ["سان استون", "پیریت", "سان استون", "پیریت"] },
  { slug: "sample-amethyst-moonstone", title: "دستبند آمیتیست ۸ میل درجه ۴ و مون استون ۸ میل درجه ۲", price: 1560000, type: "bracelet", pattern: ["آمیتیست", "مون استون", "آمیتیست", "مون استون"] },
  { slug: "sample-labradorite-larimar", title: "دستبند لابرادوریت ۸ میل درجه ۱ و لاروکیت", price: 3465000, type: "bracelet", pattern: ["لابرادوریت", "لاروکیت", "لابرادوریت", "لاروکیت"] },
  { slug: "sample-onyx-tigereye", title: "دستبند عقیق بوتسوانا و چشم ببر ۶ میل درجه ۲", price: 1260000, type: "bracelet", pattern: ["عقیق بوتسوانا", "چشم ببر", "عقیق بوتسوانا", "چشم ببر"] },
  { slug: "sample-moonstone-tourmaline", title: "دستبند مون استون ۶ میل درجه ۳ و تورمالین چند رنگ", price: 1640000, type: "bracelet", pattern: ["مون استون", "تورمالین", "مون استون", "تورمالین"] },
  { slug: "sample-necklace-strawberry", title: "گردنبند کوارتز توت فرنگی و رزکوارتز ساده ۸ میل درجه ۱", price: 2675000, type: "necklace", pattern: ["رزکوارتز", "رزکوارتز", "رزکوارتز"] },
];

const CHAKRA_COLORS: [string, string][] = [
  ["#c0392b", "#8e2a20"], ["#e67e22", "#b35a12"], ["#f1c40f", "#c4a00e"],
  ["#27ae60", "#1a7a40"], ["#2980b9", "#1a567d"], ["#5b3ea8", "#3d2875"], ["#8e44ad", "#5e2c73"],
];

/* --------------------------------- articles --------------------------------- */
const ARTICLES = [
  {
    slug: "amethyst-properties", stone: "amethyst", image: "/images/a-amethyst.png", readTime: 5,
    title: "خواص سنگ آمیتیست",
    excerpt: "آمیتیست سنگی است که به‌عنوان نماد آرامش و هوش معنوی شناخته می‌شود. طبق جدول خواص، این سنگ برای تقویت چاکرای پیشانی مفید است و به کسانی که در پی رسیدن به آرامش‌اند کمک می‌کند.",
    content: `آمیتیست یکی از محبوب‌ترین سنگ‌های طبیعی در جهان است؛ گوهر بنفشی که از دیرباز نماد آرامش، حکمت و پاکی ذهن بوده است.

## آمیتیست چیست؟
آمیتیست نوعی کوارتز بنفش است که رنگ آن از بنفش کم‌رنگ تا بنفش تیره و مایل به سرخابی متغیر است. این رنگ زیبا نتیجه وجود آهن و پرتوزایی طبیعی در ساختار کریستال است. نام آمیتیست از واژه یونانی «آمیتیستوس» به معنای «مست‌نشدنی» گرفته شده؛ چون یونانان باور داشتند این سنگ صاحبش را از مستی و بی‌هوشی محافظت می‌کند.

## خواص آمیتیست
- **آرامش و کاهش استرس:** آمیتیست برای سکون ذهن، رهایی از افکار پراکنده و کاهش اضطراب شناخته می‌شود.
- **بهبود خواب:** قرار دادن آمیتیست نزدیک بالش به خواب راحت‌تر کمک می‌کند.
- **حکمت و شهود:** در فرهنگ سنگ‌درمانی، آمیتیست با چاکرای پیشانی و تاج مرتبط است و برای تقویت شهود به کار می‌رود.
- **محافظت معنوی:** این سنگ را سپری در برابر انرژی‌های منفی می‌دانند.

## چه کسانی از آمیتیست استفاده کنند؟
متولدین بهمن، افراد دارای مشاغل پرتنش و هر کسی که به دنبال آرامش ذهنی است، می‌تواند دستبند یا آویز آمیتیست را همراه داشته باشد.

## نگهداری از آمیتیست
آمیتیست را از نور مستقیم آفتاب دور نگه دارید؛ نور طولانی می‌تواند رنگ بنفش را کم‌رنگ کند. برای پاک‌سازی انرژی آن، چند ساعت در آب نمک یا کنار سنگ سلنایت بگذارید.`,
  },
  {
    slug: "aventurine-properties", stone: "aventurine", image: "/images/a-aventurine.png", readTime: 4,
    title: "خواص سنگ اونتورین",
    excerpt: "اونتورین، سنگی است که به‌طور عمده برای جذب انرژی مثبت و شانس مورد استفاده قرار می‌گیرد. این سنگ به افزایش شانس، اعتماد به نفس، شجاعت و موفقیت در کارها معروف است.",
    content: `اونتورین به «سنگ شانس» معروف است؛ کوارتز سبز درخشانی که با ذره‌های براق مالیت، جلوه‌ای شبیه نور بازی می‌دهد.

## اونتورین چیست؟
اونتورین نوعی کوارتز با ذرات درخشان است که رنگ آن معمولاً سبز است، اما نسخه‌های آبی، نارنجی و قرمز آن هم وجود دارد. سبز اونتورین از وجود کروموفیت به وجود می‌آید.

## خواص اونتورین
- **جذب شانس و فرصت:** اونتورین را سنگ «فرصت‌های تازه» می‌نامند؛ برای شروع کار جدید و مصاحبه‌ها عالی است.
- **اعتماد به نفس:** این سنگ شجاعت در تصمیم‌گیری و رهایی از تردید می‌بخشد.
- **آرامش قلب:** اونتورین با چاکرای قلب مرتبط است و به برقراری تعادل عاطفی کمک می‌کند.
- **سلامتی:** در فرهنگ سنگ‌درمانی برای حمایت از سلامت عمومی و گردش خون به کار می‌رود.

## چه کسانی از اونتورین استفاده کنند؟
متولدین آذر و اردیبهشت، کارآفرینان و هر کسی که برای آینده‌ای تازه آماده می‌شود.

## نگهداری
اونتورین سنگی بادوام است؛ فقط از ضربه‌های شدید دورش نگه دارید و ماهی یک بار با آب ولرم و نمک پاک‌سازی کنید.`,
  },
  {
    slug: "jade-properties", stone: "jade", image: "/images/a-jade.png", readTime: 4,
    title: "خواص سنگ یشم",
    excerpt: "یشم به‌عنوان سنگی آرامبخش شناخته می‌شود و به کاهش استرس و ایجاد حس تعادل کمک می‌کند. همچنین باعث افزایش تمرکز، تقویت انرژی مثبت و بهبود کیفیت خواب می‌شود.",
    content: `یشم یکی از مقدس‌ترین گوهرها در فرهنگ شرق است؛ سنگی سبز که هزاران سال نماد حکمت، خوش‌یمنی و سلامتی بوده است.

## یشم چیست؟
دو نوع یشم وجود دارد: یشمیت (Jadeite) و نفریت (Nephrite). یشم با سبز عمیق و آرام خود در چین نماد پاکی و در آمریکای مرکزی گوهری مقدس بوده است.

## خواص یشم
- **آرامش و تعادل:** یشم حس آرامش عمیقی منتقل می‌کند و استرس را کاهش می‌دهد.
- **تمرکز:** برای افزایش تمرکز هنگام کار و مطالعه مفید است.
- **خوش‌یمنی:** در فرهنگ شرق، یشم سنگ بخت و برکت است.
- **سلامتی:** به عنوان سنگی شفابخش برای بدن شناخته می‌شود.

## چه کسانی از یشم استفاده کنند؟
افرادی که به دنبال آرامش و تمرکز هستند و علاقه‌مندان به فرهنگ و فلسفه شرق.

## نگهداری
یشم را با پارچه نرم تمیز کنید و گاهی در معرض نور ماه قرار دهید تا انرژی‌اش تازه شود.`,
  },
  {
    slug: "obsidian-properties", stone: "obsidian", image: "/images/a-obsidian.png", readTime: 5,
    title: "خواص سنگ آبسیدین",
    excerpt: "آبسیدین، سنگی آتشفشانی و بسیار قدرتمند است که در میان سنگ‌درمانگران به‌عنوان سنگ محافظ شناخته می‌شود. آبسیدین به شدت برای افرادی که با احساسات سروکار دارند توصیه می‌شود.",
    content: `آبسیدین شیشه طبیعی آتشفشانی است؛ سیاهی براق و قدرتمند که از سرد شدن سریع گدازه به وجود می‌آید.

## آبسیدین چیست؟
آبسیدین از خنک شدن سریع ماگمای آتشفشانی شکل می‌گیرد و ساختار شیشه‌ای صاف و براقی دارد. رنگ آن معمولاً سیاه است اما انواع مرواریدی، رینبو و اسنوفلک آن هم زیبا و محبوب‌اند.

## خواص آبسیدین
- **محافظت قدرتمند:** آبسیدین سپری در برابر انرژی منفی، حسادت و آلودگی محیطی است.
- **زمین‌گیری:** به حس ریشه‌داشتن و اتصال به زمین کمک می‌کند.
- **رهایی از احساسات منفی:** احساسات سرکوب‌شده را به سطح می‌آورد تا رها شوند.
- **شفاف‌بینی:** در حالت مراقبه، دید عمیق‌تر به خود کمک می‌کند.

## چه کسانی از آبسیدین استفاده کنند؟
متولدین آبان و دی، مشاوران و درمانگران، و هر کسی که محیط کاری یا زندگی‌اش پر از انرژی مخلوط است.

## نکته مهم
آبسیدین سنگی پرقدرت است؛ اگر تازه‌کار هستید، استفاده‌اش را با اونتورین یا رزکوارتز ترکیب کنید تا تعادل حفظ شود. هر چند وقت یک‌بار انرژی‌اش را با آب و نمک پاک کنید.`,
  },
  {
    slug: "unakite-properties", stone: "unakite", image: "/images/a-unakite.png", readTime: 4,
    title: "خواص سنگ اوناکیت",
    excerpt: "اوناکیت، سنگی با ترکیب رنگ‌های سبز و صورتی است که به‌ویژه برای درمان مشکلات عاطفی و تقویت احساسات مثبت شناخته می‌شود.",
    content: `اوناکیت نقاشی طبیعت است؛ ترکیبی از اپیدوت سبز و فلدسپار صورتی که در کنار هم منظره‌ای بهاری می‌سازند.

## اوناکیت چیست؟
اوناکیت سنگی دگرگشتی است با موزاییک سبز و صورتی. این ترکیب رنگی آن را به سنگی متعادل از نظر نمادین تبدیل کرده است: سبز قلب و صورتی عشق.

## خواص اوناکیت
- **شفای عاطفی:** برای رهایی از خشم‌های کهنه و زخم‌های احساسی عالی است.
- **تعادل:** حس تعادل بین احساس و منطق می‌بخشد.
- **رشد و تازگی:** برای شروع‌های تازه و بهار روح مناسب است.
- **حمایت در بارداری:** به‌طور سنتی سنگی حامی برای مادران شناخته می‌شود.

## چه کسانی از اوناکیت استفاده کنند؟
افرادی که در حال گذر از دوره‌های سخت عاطفی‌اند و کسانی که به دنبال آرامش تعادل‌محور هستند.

## نگهداری
اوناکیت را با آب ولرم بشویید و در نور ملک صبحگاهی شارژ کنید.`,
  },
  {
    slug: "stone-care-guide", stone: null, image: "/images/a-workshop.png", readTime: 6,
    title: "راهنمای نگهداری و پاک‌سازی سنگ‌های طبیعی",
    excerpt: "سنگ‌های طبیعی مثل موجودات زنده انرژی دارند؛ در این مقاله یاد می‌گیرید چطور آنها را تمیز، شارژ و نگهداری کنید تا سال‌ها همراه شما بمانند.",
    content: `سنگ‌های طبیعی گوهرهای ماندگاری هستند که با کمی مراقبت، نسل به نسل می‌توانند زیبا بمانند.

## تمیز کردن روزانه
دستبند و رینگ سنگی را بعد از استفاده با پارچه نرم و خشک پاک کنید. عرق، عطر و مواد شیمیایی دشمن درخشش سنگ‌اند؛ پس سنگ را بعد از عطر زدن بپوشید!

## پاک‌سازی انرژی
بر اساس باورهای کهن، سنگ‌ها انرژی محیط را جذب می‌کنند. برای پاک‌سازی:
- **آب و نمک:** چند ساعت در آب نمک ملایم (به‌جز سنگ‌های حساس مثل سلنایت و لابرادوریت)
- **دود:** دود کندر یا اسفند
- **صدا:** زنگ کلوشا یا سینگینگ باول
- **سنگ‌های پاک‌کننده:** کنار سلنایت یا همالایت بگذارید

## شارژ سنگ
بعد از پاک‌سازی، سنگ را زیر نور ماه (به‌خصوص ماه کامل) یا نور ملک صبحگاهی چند دقیقه‌ای قرار دهید. سنگ‌های رنگی را از آفتاب شدید دور نگه دارید.

## نگهداری درست
هر سنگ را جدا از بقیه در کیسه پارچه‌ای نگه دارید تا با ضربه به هم خط نیفتند. رینگ‌های تمام‌سنگ را از مواد شوینده دور کنید.`,
  },
];

/* ------------------------------------ faq ----------------------------------- */
const FAQS = [
  { question: "چطور از طبیعی بودن سنگ‌ها مطمئن شوم؟", answer: "همه سنگ‌های گالری سنگ‌آرا با گارانتی طبیعی بودن عرضه می‌شوند و هر محصول شناسنامه سنگ دارد. در صورت اثبات مصنوعی بودن، وجه شما کامل پس داده می‌شود." },
  { question: "هزینه و زمان ارسال سفارش چقدر است؟", answer: "ارسال به تهران با پیک ۱ تا ۲ روز کاری و ارسال به سایر شهرها با پست پیشتاز ۳ تا ۵ روز کاری انجام می‌شود. سفارش‌های بالای ۲ میلیون تومان ارسال رایگان دارند." },
  { question: "سایز مناسب دستبند و رینگ را چطور انتخاب کنم؟", answer: "برای رینگ از ابزار «سایز‌یاب» در صفحه محصول استفاده کنید؛ کافی است قطر داخلی رینگ فعلی‌تان را با خط‌کش اندازه بزنید. برای دستبند، دور مچ را با نخ اندازه بزنید و یک سانت اضافه کنید." },
  { question: "امکان مرجوع کردن سفارش وجود دارد؟", answer: "بله؛ تا ۷ روز پس از دریافت، اگر محصول استفاده نشده باشد و بسته‌بندی سالم باشد، امکان مرجوعی کامل وجود دارد." },
  { question: "دستبند سفارشی (زیورآلات‌ساز) چطور ساخته می‌شود؟", answer: "در بخش زیورآلات‌ساز، مهره‌ها را روی بوم طراحی می‌چینید، سایز و نوع بند را انتخاب می‌کنید و ما دستبند شما را با دست می‌بافیم و ۵ روز کاری ارسال می‌کنیم." },
  { question: "درخواست سفارش اختصاصی برای مراسم و سازمان‌ها دارید؟", answer: "بله؛ برای سفارش‌های عمده و اختصاصی (هدیه سازمانی، مراسم، جشنواره) از طریق شماره‌های تماس با بخش فروش هماهنگ کنید." },
];

/* ----------------------------------- main ------------------------------------ */
async function main() {
  await db.review.deleteMany();
  await db.product.deleteMany();
  await db.article.deleteMany();
  await db.bead.deleteMany();
  await db.design.deleteMany();
  await db.order.deleteMany();
  await db.faq.deleteMany();
  await db.property.deleteMany();
  await db.birthMonth.deleteMany();
  await db.category.deleteMany();
  await db.stone.deleteMany();

  // stones
  const stoneMap = new Map<string, string>();
  for (const s of STONES) {
    const created = await db.stone.create({ data: s });
    stoneMap.set(s.slug, created.id);
  }

  // birth months
  for (const m of BIRTH_MONTHS) {
    await db.birthMonth.create({
      data: {
        slug: m.slug, title: m.title, monthNo: m.monthNo, zodiac: m.zodiac, element: m.element,
        traits: JSON.stringify(m.traits), description: m.description,
        stones: { connect: m.stones.filter((s) => stoneMap.has(s)).map((s) => ({ id: stoneMap.get(s)! })) },
      },
    });
  }

  // categories
  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const created = await db.category.create({ data: c });
    catMap.set(c.slug, created.id);
  }

  // properties
  const propMap = new Map<string, string>();
  for (const p of PROPERTIES) {
    const created = await db.property.create({ data: p });
    propMap.set(p.title, created.id);
  }

  // beads
  for (const b of beadRows()) {
    await db.bead.create({ data: b });
  }

  // products
  for (const p of PRODUCTS) {
    const { cat, stone, props, designConfig, ...rest } = p;
    await db.product.create({
      data: {
        ...rest,
        images: JSON.stringify(rest.images ?? []),
        sizes: rest.sizes ? JSON.stringify(rest.sizes) : null,
        comparePrice: rest.comparePrice ?? null,
        designConfig: designConfig ?? null,
        soldCount: rest.soldCount ?? 20 + ((rest.price / 10000) % 180),
        rating: rest.rating ?? 4.2 + ((rest.price % 8) / 10) * 0.8,
        categoryId: catMap.get(cat) ?? null,
        stoneId: stone ? stoneMap.get(stone) ?? null : null,
        properties: props ? { connect: props.filter((t) => propMap.has(t)).map((t) => ({ id: propMap.get(t)! })) } : undefined,
      },
    });
  }

  // builder samples
  const TARGET_COUNT: Record<string, number> = { bracelet: 18, necklace: 26, rosary: 34 };
  let si = 0;
  for (const s of SAMPLES) {
    const base = s.pattern.map((name, i) => {
      if (name === "قرمز چاکرا") return { n: "مهره چاکرا ۱", s: 8, ...pair(CHAKRA_COLORS[0]) };
      if (name === "نارنجی چاکرا") return { n: "مهره چاکرا ۲", s: 8, ...pair(CHAKRA_COLORS[1]) };
      if (name === "زرد چاکرا") return { n: "مهره چاکرا ۳", s: 8, ...pair(CHAKRA_COLORS[2]) };
      if (name === "سبز چاکرا") return { n: "مهره چاکرا ۴", s: 8, ...pair(CHAKRA_COLORS[3]) };
      if (name === "آبی چاکرا") return { n: "مهره چاکرا ۵", s: 8, ...pair(CHAKRA_COLORS[4]) };
      if (name === "نیلی چاکرا") return { n: "مهره چاکرا ۶", s: 8, ...pair(CHAKRA_COLORS[5]) };
      if (name === "بنفش چاکرا") return { n: "مهره چاکرا ۷", s: 8, ...pair(CHAKRA_COLORS[6]) };
      const b = BEAD_PRICES[name];
      if (!b) return { n: name, s: 8, c: "#888", c2: "#555", p: 45000 };
      return { n: `${name} ۸ میل درجه ${i % 2 === 0 ? 1 : 2}`, s: 8, c: b.c, c2: b.c2, p: b.p8 };
    });
    function pair([c, c2]: [string, string]) {
      return { c, c2, p: 45000 };
    }
    // repeat pattern to fill a full piece
    const target = TARGET_COUNT[s.type] ?? 18;
    const beads: { n: string; s: number; c: string; c2: string; p: number }[] = [];
    for (let k = 0; k < target; k++) beads.push(base[k % base.length]);
    const realTotal = beads.reduce((sum, b) => sum + b.p, 0);
    const roundedPrice = Math.round(realTotal / 5000) * 5000;
    await db.product.create({
      data: {
        slug: s.slug,
        title: s.title,
        price: roundedPrice,
        description: `نمونه‌کاری ساخته‌شده در کارگاه سنگ‌آرا؛ با زیورآلات‌ساز می‌توانید نسخه اختصاصی خودتان را بچینید.`,
        images: "[]",
        isSample: true,
        rating: 4.8,
        soldCount: 40 + si * 7,
        designConfig: makeDesign(s.type, beads),
        categoryId: catMap.get(s.type === "necklace" ? "necklace" : "bracelet-stone") ?? null,
      },
    });
    si++;
  }

  // articles
  for (const a of ARTICLES) {
    const { stone, ...rest } = a;
    await db.article.create({ data: { ...rest, stoneSlug: stone ?? null } });
  }

  // faq
  let fi = 1;
  for (const f of FAQS) {
    await db.faq.create({ data: { ...f, order: fi++ } });
  }

  const counts = {
    stones: await db.stone.count(),
    beads: await db.bead.count(),
    categories: await db.category.count(),
    birthMonths: await db.birthMonth.count(),
    products: await db.product.count(),
    samples: await db.product.count({ where: { isSample: true } }),
    properties: await db.property.count(),
    articles: await db.article.count(),
    faqs: await db.faq.count(),
  };
  console.log("SEED DONE", JSON.stringify(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
