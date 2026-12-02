/**
 * هندسه‌ی زیورآلات‌ساز — پرت‌شده‌ی ۱:۱ از ماژول هندسه‌ی سایت اصلی (sangaragallery.com)
 * همه‌ی ثابت‌ها، فرمول‌ها و رفتارها عیناً از کد اصلی استخراج شده‌اند.
 *
 * منابع (ماژول‌های اصلی):
 *  - ثابت‌ها و چیدمان: BRACELET_BASE_CIRCUMFERENCE_MM=120، CENTER=200، KNOT_GAP_RAD=۳۴°،
 *    LOBSTER_GAP_RAD=۳۰°، MIN_RING_RADIUS=30، SCALE_PX_PER_MM=2.5، VIEW_ZOOM_OUT=1.8
 *  - شعاع حلقه: r = max(2.5×Σسایز‌ها/کمان, 2.5×طول‌هدف/کمان)
 *  - شروع چیدمان: زاویه‌ی π/2 + شکاف/۲ (پایین، سمت راست شکاف)، پیمایش با گام قطر مهره
 */

/* ---------------------------- ثابت‌ها ---------------------------- */

export const SCALE_PX_PER_MM = 2.5;
export const CENTER = 200;
export const BRACELET_BASE_CIRCUMFERENCE_MM = 120;
export const NECKLACE_BASE_CIRCUMFERENCE_MM = 300;
export const KNOT_GAP_RAD = (34 * Math.PI) / 180;
export const LOBSTER_GAP_RAD = (30 * Math.PI) / 180;
/** شکاف پیش‌فرض بیضی (گردنبند نخی) — ۲۴ درجه */
export const ELLIPSE_GAP_RAD = (24 * Math.PI) / 180;
export const MIN_RING_RADIUS = 30;
export const VIEW_MARGIN_PX = 30;
export const VIEW_ZOOM_OUT = 1.8;

export type RingShape = "circle" | "ellipse";

export interface LayoutItem {
  key: string;
  sizeMm?: number | null;
  image?: string | null;
}

export interface PlacedItemResult {
  item: LayoutItem;
  x: number;
  y: number;
  radiusPx: number;
  rotationDeg: number;
}

/* ---------------------------- ابزار ---------------------------- */

/** گرد کردن تا دو رقم — دقیقاً مثل r2 اصلی */
export const r2 = (v: number): number => Math.round(100 * v) / 100;

/**
 * سایه‌کردن رنگ hex — پرت دقیق shadeHex اصلی:
 * t منفی = تیره (ضرب در ۱+t)، t مثبت = روشن (نزدیک به سفید)
 */
export function shadeHex(hex: string, t: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(n)) return hex;
  const ch = (v: number) => Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t);
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((0x1000000 | (r << 16) | (g << 8) | b)).toString(16).slice(1)}`;
}

/**
 * استایل نخ اصلی — پرت دقیق threadStrokeStyle:
 * فقط وقتی رنگ نخ انتخاب شده خروجی می‌دهد؛ opacity هنگام خالی بودن یا کشیدن نصف می‌شود.
 */
export function threadStrokeStyle(
  hex: string | null,
  flag?: boolean,
): { stroke: string; opacity: number; filter: string } | null {
  if (!hex) return null;
  return { stroke: hex, opacity: flag ? 0.5 : 1, filter: "drop-shadow(0 0 0.6px rgba(0,0,0,0.55))" };
}

/* ------------------------- کمان بیضی واحد ------------------------- */

const ellipseRx = 1.35;
const ellipseRy = 0.7407407407407407;

interface UnitArc {
  length: number;
  thetaAt(dist: number): number;
}

const arcCache = new Map<string, UnitArc>();

/** طول کمان بیضی واحد با انتگرال‌گیری عددی (۲۴۰۰ پاره) — عین makeUnitArc اصلی */
export function makeUnitArc(rx: number, ry: number, start: number, span: number, segs = 2400): UnitArc {
  const key = `${rx}|${ry}|${start}|${span}`;
  const hit = arcCache.get(key);
  if (hit) return hit;
  const acc = new Float64Array(segs + 1);
  let px = rx * Math.cos(start);
  let py = ry * Math.sin(start);
  for (let i = 1; i <= segs; i++) {
    const th = start + (span * i) / segs;
    const cx = rx * Math.cos(th);
    const cy = ry * Math.sin(th);
    acc[i] = acc[i - 1] + Math.hypot(cx - px, cy - py);
    px = cx;
    py = cy;
  }
  const total = acc[segs];
  const arc: UnitArc = {
    length: total,
    thetaAt(dist: number): number {
      if (dist <= 0) return start;
      if (dist >= total) return start + span;
      let lo = 0;
      let hi = segs;
      for (; hi - lo > 1; ) {
        const mid = (lo + hi) >> 1;
        if (acc[mid] <= dist) lo = mid;
        else hi = mid;
      }
      const seg = acc[hi] - acc[lo];
      const f = seg > 0 ? (dist - acc[lo]) / seg : 0;
      return start + span * (lo + f) / segs;
    },
  };
  arcCache.set(key, arc);
  return arc;
}

/* ------------------- زاویه‌ها و نقاط روی حلقه ------------------- */

export const HALF_PI = Math.PI / 2;

/** بازه‌ی زاویه‌ی کمان — عین تابع d اصلی */
export function arcSpan(shape: RingShape, gapRad = 0): { start: number; span: number } {
  if (shape === "ellipse") return { start: HALF_PI + ELLIPSE_GAP_RAD / 2, span: 2 * Math.PI - ELLIPSE_GAP_RAD };
  if (gapRad > 0) return { start: HALF_PI + gapRad / 2, span: 2 * Math.PI - gapRad };
  return { start: 0, span: 2 * Math.PI };
}

/** نقطه‌ی واحد روی دایره/بیضی — عین تابع x اصلی */
export function pointAt(shape: RingShape, t: number): { x: number; y: number } {
  if (shape === "circle") return { x: Math.cos(t), y: Math.sin(t) };
  return { x: ellipseRx * Math.cos(t), y: ellipseRy * Math.sin(t) };
}

/** چرخش تصویر مهره در زاویه‌ی داده‌شده — عین تابع m اصلی */
export function rotationAt(shape: RingShape, t: number): number {
  if (shape === "circle") return (180 * t) / Math.PI + 90;
  const a = pointAt(shape, t - 0.001);
  const b = pointAt(shape, t + 0.001);
  const dx = b.x - a.x;
  return (180 * Math.atan2(b.y - a.y, dx)) / Math.PI + 90;
}

/** زاویه‌ی نقطه‌ی (x,y) نسبت به مرکز — عین angleFromCenter اصلی */
export function angleFromCenter(x: number, y: number): number {
  let a = Math.atan2(y - CENTER, x - CENTER);
  if (a < 0) a += 2 * Math.PI;
  return a;
}

/** طول کمان بیضی واحد (با شکاف ۲۴ درجه) — کش‌شده */
export function ellipseArc(gap = ELLIPSE_GAP_RAD): UnitArc {
  const { start, span } = arcSpan("ellipse", gap);
  return makeUnitArc(ellipseRx, ellipseRy, start, span);
}

/* ------------------------ شعاع حلقه ------------------------ */

/** عین computeRingRadius اصلی (g): r = max(بزرگ‌ترین قید مهره‌ها, قید طول هدف) */
export function computeRingRadius(
  items: { sizeMm?: number | null }[],
  targetLenMm: number,
  shape: RingShape,
  gapRad = 0,
): number {
  if (items.length === 0) return MIN_RING_RADIUS;
  const { span } = arcSpan(shape, gapRad);
  const arcLen = shape === "ellipse" ? ellipseArc().length : span;
  const sumSizes = items.reduce((s, it) => s + (it.sizeMm ?? 8), 0);
  return Math.max((SCALE_PX_PER_MM * sumSizes) / arcLen, (SCALE_PX_PER_MM * targetLenMm) / arcLen);
}

/** شعاع حلقه‌ی زنجیر گردنبند از طول سانتی‌متر — عین computeChainRingRadius اصلی */
export function computeChainRingRadius(lengthCm: number): number {
  return (10 * lengthCm * SCALE_PX_PER_MM) / ellipseArc().length;
}

/* ------------------------ چیدمان مهره‌ها ------------------------ */

/**
 * چیدمان مهره‌ها روی حلقه — پرت دقیق computeBeadPlacements اصلی.
 * دایره: زاویه‌ی شروع از لبه‌ی شکاف، گام هر مهره = قطر مهره / شعاع.
 * بیضی: توزیع بر اساس طول کمان.
 */
export function computeBeadPlacements(
  items: LayoutItem[],
  targetLenMm: number = BRACELET_BASE_CIRCUMFERENCE_MM,
  shape: RingShape = "circle",
  gapRad = 0,
): PlacedItemResult[] {
  if (items.length === 0) return [];
  const radius = computeRingRadius(items, targetLenMm, shape, gapRad);
  const { start, span } = arcSpan(shape, gapRad);

  if (shape === "ellipse") {
    const arc = ellipseArc();
    let dist = 0;
    return items.map((item) => {
      const dia = (item.sizeMm ?? 8) * SCALE_PX_PER_MM;
      const mid = dist + dia / 2;
      dist += dia;
      const th = arc.thetaAt(mid / radius);
      const pt = pointAt(shape, th);
      return {
        item,
        x: r2(CENTER + radius * pt.x),
        y: r2(CENTER + radius * pt.y),
        radiusPx: dia / 2,
        rotationDeg: r2(rotationAt(shape, th)),
      };
    });
  }

  let cursor = start;
  return items.map((item) => {
    const dia = (item.sizeMm ?? 8) * SCALE_PX_PER_MM;
    const step = radius > 0 ? dia / radius : 0;
    const mid = cursor + step / 2;
    cursor += step;
    const pt = pointAt(shape, mid);
    return {
      item,
      x: r2(CENTER + radius * pt.x),
      y: r2(CENTER + radius * pt.y),
      radiusPx: dia / 2,
      rotationDeg: r2(rotationAt(shape, mid)),
    };
  });
}

/** چیدمان مهره‌های گردنبند زنجیری — عین computeChainNecklacePlacements اصلی */
export function computeChainNecklacePlacements(
  items: LayoutItem[],
  lengthCm: number,
): PlacedItemResult[] {
  if (items.length === 0) return [];
  const radius = computeChainRingRadius(lengthCm);
  const arc = ellipseArc();
  const dias = items.map((it) => (it.sizeMm ?? 8) * SCALE_PX_PER_MM);
  const total = dias.reduce((a, b) => a + b, 0);
  let dist = Math.max(0, (radius * arc.length - total) / 2);
  return items.map((item, i) => {
    const dia = dias[i];
    const th = arc.thetaAt((dist + dia / 2) / radius);
    dist += dia;
    const pt = pointAt("ellipse", th);
    return {
      item,
      x: r2(CENTER + radius * pt.x),
      y: r2(CENTER + radius * pt.y),
      radiusPx: dia / 2,
      rotationDeg: r2(rotationAt("ellipse", th)),
    };
  });
}

/* ------------------------ مسیر نخ ------------------------ */

/** مسیر چندضلعی نخ — عین computeRingPathD اصلی (۱۲۰ نمونه) */
export function computeRingPathD(
  radius: number,
  shape: RingShape,
  samples = 120,
  gapRad = 0,
  open = false,
): string {
  const { start, span } = arcSpan(shape, gapRad);
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = start + (span * i) / samples;
    const pt = pointAt(shape, t);
    const x = CENTER + radius * pt.x;
    const y = CENTER + radius * pt.y;
    pts.push(`${i === 0 ? "M" : "L"} ${r2(x)} ${r2(y)}`);
  }
  if (shape === "circle" && gapRad <= 0 && !open) pts.push("Z");
  return pts.join(" ");
}

/** دو سر شکاف قفل — عین computeGapEndpoints اصلی (بیضی همیشه شکاف ۲۴ درجه) */
export function computeGapEndpoints(
  radius: number,
  shape: RingShape,
  gapRad = 0,
): { a: { x: number; y: number }; b: { x: number; y: number } } {
  const half = (shape === "ellipse" ? ELLIPSE_GAP_RAD : gapRad) / 2;
  const pa = pointAt(shape, HALF_PI - half);
  const pb = pointAt(shape, HALF_PI + half);
  return {
    a: { x: CENTER + radius * pa.x, y: CENTER + radius * pa.y },
    b: { x: CENTER + radius * pb.x, y: CENTER + radius * pb.y },
  };
}

/** دو سر خط قفل بیضی (شکاف ۲۴ درجه) — عین computeClaspEndpoints اصلی */
export function computeClaspEndpoints(radius: number): {
  a: { x: number; y: number };
  b: { x: number; y: number };
} {
  const pa = pointAt("ellipse", HALF_PI - ELLIPSE_GAP_RAD / 2);
  const pb = pointAt("ellipse", HALF_PI + ELLIPSE_GAP_RAD / 2);
  return {
    a: { x: CENTER + radius * pa.x, y: CENTER + radius * pa.y },
    b: { x: CENTER + radius * pb.x, y: CENTER + radius * pb.y },
  };
}

/** نقطه‌ی قفل زنجیر — عین computeChainClaspPoint اصلی (پایین بیضی) */
export function computeChainClaspPoint(radius: number): { x: number; y: number } {
  const pt = pointAt("ellipse", (3 * Math.PI) / 2);
  return { x: CENTER + radius * pt.x, y: CENTER + radius * pt.y };
}

/* ------------------------ قاب و زوم ------------------------ */

export interface FitViews {
  h0: number;
  zDef: number;
  zMax: number;
  dDef: number;
  dxDef: number;
}

/** قاب‌بندی خودکار صحنه — پرت دقیق computeFitViews اصلی */
export function computeFitViews(
  radius: number,
  shape: RingShape,
  maxBeadPx: number,
  claspExtentPx: number,
  hover?: { x: number; y: number; w: number; h: number } | null,
): FitViews {
  const rx = shape === "ellipse" ? ellipseRx * radius : radius;
  const ry = shape === "ellipse" ? ellipseRy * radius : radius;
  const h0 = (rx + VIEW_MARGIN_PX) * VIEW_ZOOM_OUT;
  const d = Math.max(rx, ry) + maxBeadPx + 14;
  let half: number;
  let dDef = 0;
  let dxDef = 0;
  if (hover && hover.w > 0 && hover.h > 0) {
    const m = Math.max(hover.w, hover.h);
    half = m / 2 + Math.max(10, 0.035 * m);
    dxDef = hover.x + hover.w / 2 - CENTER;
    dDef = hover.y + hover.h / 2 - CENTER;
  } else if (claspExtentPx > 0) {
    const e = ry + maxBeadPx;
    half = Math.max(rx + maxBeadPx + 14, ((e + e + claspExtentPx) / 2) + 14);
    dDef = claspExtentPx / 2;
  } else {
    half = 1.2 * d;
  }
  half = Math.min(h0, Math.max(half, d));
  const zDef = h0 / half;
  return {
    h0,
    zDef,
    zMax: Math.max(h0 / Math.min(d, half), 6 * zDef),
    dDef,
    dxDef,
  };
}

/** viewBox برای زوم دلخواه — پرت دقیق viewBoxForZoom اصلی */
export function viewBoxForZoom(views: FitViews, zoom: number): string {
  const half = views.h0 / zoom;
  let n: number;
  if (zoom >= views.zDef) {
    n =
      views.zMax > views.zDef
        ? Math.min(1, Math.max(0, (views.zMax - zoom) / (views.zMax - views.zDef)))
        : 0;
  } else {
    n = views.zDef > 1 ? Math.max(0, (zoom - 1) / (views.zDef - 1)) : 0;
  }
  const cx = CENTER + views.dxDef * n;
  const cy = CENTER + views.dDef * n;
  return `${cx - half} ${cy - half} ${2 * half} ${2 * half}`;
}

/* ------------------------ درج مهره ------------------------ */

/** اندیس درج برای زاویه‌ی داده‌شده — پرت دقیق insertIndexAtAngle اصلی */
export function insertIndexAtAngle(angles: number[], angle: number): number {
  const n = angles.length;
  if (n === 0) return 0;
  const TAU = 2 * Math.PI;
  const wrap = (a: number) => {
    let t = a % TAU;
    if (t > Math.PI) t -= TAU;
    if (t <= -Math.PI) t += Math.PI;
    return t;
  };
  const diffs = [0];
  for (let i = 1; i < n; i++) diffs.push(diffs[i - 1] + wrap(angles[i] - angles[i - 1]));
  const dir = n > 1 ? Math.sign(diffs[n - 1]) || 1 : 1;
  const mid = n > 1 ? diffs[n - 1] / 2 : 0;
  let d = wrap(angle - angles[0]);
  for (; d > mid + Math.PI; ) d -= TAU;
  for (; d <= mid - Math.PI; ) d += TAU;
  let idx = 0;
  for (let i = 0; i < n; i++) if (dir * diffs[i] < dir * d) idx = i + 1;
  return idx;
}
