// Persian number + currency formatting helpers (RTL friendly)

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

// Format price in Tomans, e.g. 92000000 -> "۹٬۲۰۰٬۰۰۰ تومان"
// Accepts number or BigInt (Prisma returns BigInt for BigInt columns)
export function formatToman(rial: number | bigint): string {
  const n = typeof rial === "bigint" ? Number(rial) : rial;
  const toman = Math.round(n / 10);
  const grouped = toman.toLocaleString("en-US");
  return `${toFa(grouped)} تومان`;
}

// Compact format for large numbers, e.g. "۹۲M تومان"
export function formatTomanCompact(rial: number | bigint): string {
  const n = typeof rial === "bigint" ? Number(rial) : rial;
  const toman = Math.round(n / 10);
  if (toman >= 1_000_000) return `${toFa((toman / 1_000_000).toFixed(1))}M تومان`;
  if (toman >= 1_000) return `${toFa((toman / 1_000).toFixed(0))}K تومان`;
  return formatToman(n);
}

export function discountPercent(
  price: number | bigint,
  discountPrice?: number | bigint | null
): number | null {
  const p = typeof price === "bigint" ? Number(price) : price;
  const d =
    discountPrice == null
      ? 0
      : typeof discountPrice === "bigint"
      ? Number(discountPrice)
      : discountPrice;
  if (!d || d >= p) return null;
  return Math.round(((p - d) / p) * 100);
}
