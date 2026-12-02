export function formatPrice(n: number): string {
  return n.toLocaleString("fa-IR");
}

export function formatPriceToman(n: number): string {
  return `${n.toLocaleString("fa-IR")} تومان`;
}

export function faNum(n: number | string): string {
  if (typeof n === "number") return n.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
  return n;
}

export function cnImages(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function parseJson<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/** Persian month slug helpers */
export const MONTH_SLUGS = [
  "farvardin", "ordibehesht", "khordad", "tir", "mordad", "shahrivar",
  "mehr", "aban", "azar", "dey", "bahman", "esfand",
];

export const MONTH_TITLES = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

export function discountPercent(price: number, comparePrice?: number | null): number | null {
  if (!comparePrice || comparePrice <= price) return null;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}
