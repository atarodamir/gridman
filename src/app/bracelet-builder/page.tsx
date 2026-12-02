import { BraceletBuilder } from "./builder-client";

export const metadata = {
  title: "بیلدر دستبند، گردنبند و تسبیح اختصاصی",
  description:
    "دستبند، گردنبند یا تسبیح دلخواهتون رو مهره‌به‌مهره با سنگ‌های طبیعی بسازید — سایز و قیمت به‌صورت زنده محاسبه می‌شه.",
};

export default function BuilderPage() {
  return (
    <div className="min-h-screen bg-jade-ground" dir="rtl">
      <BraceletBuilder />
    </div>
  );
}
