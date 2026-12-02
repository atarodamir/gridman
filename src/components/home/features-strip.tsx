import Link from "next/link";
import { Gem, Hammer, Leaf, PackageCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const FEATURES = [
  { icon: ShieldCheck, title: "شناسنامه سنگ", text: "هر سنگ با مشخصات، چاکرا و خواصش عرضه می‌شود." },
  { icon: Hammer, title: "کارگاه اختصاصی", text: "دستبندهای سفارشی در کارگاه خودمان دست‌بافته می‌شوند." },
  { icon: Truck, title: "ارسال سریع", text: "تهران ۱-۲ روزه با پیک؛ شهرستان ۳-۵ روزه با پست." },
  { icon: RotateCcw, title: "۷ روز ضمانت بازگشت", text: "بدون قید و شرط، اگر راضی نبودی برگردان." },
];

export function FeaturesStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 lg:px-6">
      <div className="relative z-10 -mt-8 grid grid-cols-2 gap-3 rounded-[1.8rem] border border-border/60 bg-card p-4 stone-shadow sm:grid-cols-4 sm:gap-4 sm:p-6">
        {FEATURES.map((f) => (
          <div key={f.title} className="flex items-center gap-3 rounded-2xl p-2">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
              <f.icon className="h-5.5 w-5.5" />
            </span>
            <div>
              <p className="text-[13px] font-extrabold">{f.title}</p>
              <p className="mt-0.5 hidden text-[11.5px] leading-5 text-muted-foreground sm:block">{f.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PackageBadge() {
  return <PackageCheck className="h-4 w-4" />;
}

export function LeafBadge() {
  return <Leaf className="h-4 w-4" />;
}

export function GemLink() {
  return (
    <Link href="/" className="flex items-center gap-2 text-primary">
      <Gem className="h-5 w-5" />
      سنگ آرا
    </Link>
  );
}
