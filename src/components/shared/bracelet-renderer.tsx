"use client";

/**
 * موتور رندر زیورآلات — پرت‌شده‌ی ۱:۱ از سایت اصلی (sangaragallery.com)
 *
 * فرمول‌ها عیناً از کد اصلی:
 *   - شعاع حلقه: r = max(2.5×Σسایز‌ها/کمان, 2.5×طول‌هدف/کمان)
 *   - طول‌هدف دستبند: knot → 152mm، سایر → 167mm (braceletFullCm ۱۶.۷ − ۱۵ )
 *   - شکاف قفل بافت ۳۴°، قفل طوطی ۳۰° — همیشه در پایین حلقه
 *   - قفل با مقیاس T = min(1.8, max(1, r/60)) و چرخش ۱۸۰ درجه رسم می‌شود
 */

import { BEADS, THREAD_COLORS, type BeadItem } from "@/data/builder-data";
import {
  CENTER,
  SCALE_PX_PER_MM,
  KNOT_GAP_RAD,
  LOBSTER_GAP_RAD,
  computeBeadPlacements,
  computeRingRadius,
  computeRingPathD,
  computeGapEndpoints,
  computeClaspEndpoints,
  computeChainClaspPoint,
  computeChainRingRadius,
  computeChainNecklacePlacements,
  computeFitViews,
  viewBoxForZoom,
  threadStrokeStyle,
  type LayoutItem,
} from "./builder-geometry";
import { ClaspArt, ChainArt, ChainClasp, type ClaspEndBead } from "./builder-clasp";

/* ------------------------------ انواع ------------------------------ */

export type BuilderKind = "bracelet" | "necklace" | "tasbih";
export type BuilderModel = "plain" | "two_row" | "leather";
export type ClaspKind = "knot" | "lobster";

export interface PlacedBead {
  key: string;
  beadId: number;
  x: number;
  y: number;
  size: number;
  angle: number;
  image: string;
}

/* ثابت‌های قدیمی برای سازگاری بخش‌های دیگر سایت */
export const SCALE = SCALE_PX_PER_MM;
export const CENTER_SVG = CENTER;
export const WRIST_SLACK_MM = 15;
export const DEFAULT_WRIST_MM = 152;

export function beadById(id: number): BeadItem | undefined {
  return BEADS.find((b) => b.id === id);
}

/** طول‌هدف حلقه بر حسب نوع قفل — دقیقاً مثل اصلی (nk) */
export function braceletTargetLenMm(clasp: ClaspKind | null): number {
  return Math.max(60, 10 * 16.7 - 15 * (clasp === "knot" ? 1 : 0));
}

/** طول نمایشی دستبند (سانت) — دقیقاً مثل اصلی: Σسایز‌ها + ۱۵ فقط برای قفل بافت دارای مهره */
export function braceletDisplayLenCm(sizesMm: number[], clasp: ClaspKind | null): number {
  const base = sizesMm.reduce((s, v) => s + v, 0);
  const slack = clasp === "knot" && sizesMm.length > 0 ? 15 : 0;
  return (base + slack) / 10;
}

/* ---------- سازگاری قدیمی (بخش‌های دیگر سایت از این‌ها استفاده می‌کنند) ---------- */

export function threadRadius(wristMm: number): number {
  const full = Math.max(wristMm, 40) + WRIST_SLACK_MM;
  return (full * SCALE) / (2 * Math.PI);
}

export function defaultThreadHex(hex?: string): string {
  return hex || THREAD_COLORS.find((c) => c.id === 16)?.hex || "#1d1d1f";
}

export function layoutBeads(beadIds: number[], wristMm: number, r?: number): PlacedBead[] {
  const radius = r ?? threadRadius(wristMm || DEFAULT_WRIST_MM);
  const out: PlacedBead[] = [];
  let angle = -21.36;
  beadIds.forEach((id, i) => {
    const b = beadById(id);
    if (!b) return;
    const size = b.sizeMm * SCALE;
    out.push({
      key: `${id}-${i}`,
      beadId: id,
      x: CENTER + radius * Math.cos((angle * Math.PI) / 180),
      y: CENTER + radius * Math.sin((angle * Math.PI) / 180),
      size,
      angle,
      image: b.image,
    });
    angle += (size / radius) * (180 / Math.PI);
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* دستبند — مسیر رندر دقیق اصلی                                        */
/* ------------------------------------------------------------------ */

export interface BraceletDesignSpec {
  beadIds: number[];
  /** فقط برای سازگاری؛ در هندسه‌ی اصلی اثری روی بوم ندارد */
  wristMm?: number;
  threadHex: string;
  clasp: ClaspKind | null;
  model?: BuilderModel;
  leatherHex?: string | null;
  /** قدیمی — مهره‌های سر قفل به‌صورت تصویر */
  knotImages?: [string | null, string | null];
  /** مهره‌های سر قفل با سایز واقعی (مسیر دقیق اصلی) */
  headBeads?: [ClaspEndBead | null, ClaspEndBead | null];
  highlightSlot?: number | null;
  missingSlots?: number[];
  onSlotClick?: (slot: number) => void;
  onBeadClick?: (index: number) => void;
  showDropHint?: boolean;
  dropSizeMm?: number;
  /** کلاس مهره‌ها هنگام تعامل */
  beadPop?: number | null;
}

/** آثار قدیمی دو ردیفه/بافت چرم — خارج از محدوده‌ی بازنویسی فعلی */
function WovenArtwork({
  beadIds,
  wristMm,
  threadHex,
  model,
  leatherHex,
  clasp,
}: {
  beadIds: number[];
  wristMm: number;
  threadHex: string;
  model: BuilderModel;
  leatherHex?: string | null;
  clasp: ClaspKind | null;
}) {
  const wrist = wristMm || DEFAULT_WRIST_MM;
  const r = threadRadius(wrist);
  const pad = 42.07;
  const vb = `${CENTER - r - pad} ${CENTER - r - pad} ${(r + pad) * 2} ${(r + pad) * 2}`;
  const placed = layoutBeads(beadIds, wrist, r);
  const isLeather = model === "leather";

  const rowA = placed.filter((_, i) => i % 2 === 0);
  const rowB = placed.filter((_, i) => i % 2 === 1);
  const rA = r - 11 * (r / 66.45);
  const rB = r + 11 * (r / 66.45);
  const reLayout = (list: PlacedBead[], radius: number) =>
    list.map((b, i) => {
      const step = (b.size / radius) * (180 / Math.PI);
      const a = -21.36 + i * step * 2.05;
      return { ...b, x: CENTER + radius * Math.cos((a * Math.PI) / 180), y: CENTER + radius * Math.sin((a * Math.PI) / 180), angle: a };
    });
  const rowAP = reLayout(rowA, rA);
  const rowBP = reLayout(rowB, rB);

  const all = [...rowAP, ...rowBP];
  return (
    <svg viewBox={vb} className="h-full w-full" role="img" aria-label="پیش‌نمایش دستبند">
      <circle
        cx={CENTER}
        cy={CENTER}
        r={r}
        fill="none"
        stroke={isLeather && leatherHex ? leatherHex : threadHex}
        strokeLinecap="round"
        strokeWidth={isLeather ? 4.4 : 2}
        strokeDasharray={isLeather ? undefined : "6 6"}
        style={{ opacity: isLeather ? 0.9 : 0.5, filter: "drop-shadow(0 0 0.6px rgba(0,0,0,0.55))" }}
      />
      {isLeather && leatherHex && (
        <circle cx={CENTER} cy={CENTER} r={r + 4} fill="none" stroke={leatherHex} strokeLinecap="round" strokeWidth={3.2} opacity={0.75} />
      )}
      {all.map((b, i) => (
        <g key={`${b.key}-${i}`}>
          <image
            href={b.image}
            x={b.x - b.size / 2}
            y={b.y - b.size / 2}
            width={b.size}
            height={b.size}
            clipPath="circle(50%)"
            transform={`rotate(${b.angle + 90} ${b.x} ${b.y})`}
            preserveAspectRatio="xMidYMid slice"
          />
          <circle cx={b.x} cy={b.y} r={b.size / 2} fill="transparent" />
        </g>
      ))}
      {clasp === "knot" ? null : null}
    </svg>
  );
}

/** دستبند ساده — دقیقاً مطابق مسیر رندر اصلی */
export function PlainBraceletArt({
  beadIds,
  threadHex,
  clasp,
  headBeads,
  highlightSlot,
  missingSlots,
  onSlotClick,
  onBeadClick,
  showDropHint,
  dropSizeMm,
  beadPop,
  className,
  ariaLabel = "پیش‌نمایش دستبند",
  /** طول‌هدف پایه — کارت نمونه‌کارها ۱۲۰mm استفاده می‌کند (مثل اصلی) */
  baseLenMm,
}: {
  beadIds: number[];
  threadHex: string;
  clasp: ClaspKind | null;
  headBeads?: [ClaspEndBead | null, ClaspEndBead | null];
  highlightSlot?: number | null;
  missingSlots?: number[];
  onSlotClick?: (slot: number) => void;
  onBeadClick?: (index: number) => void;
  showDropHint?: boolean;
  dropSizeMm?: number;
  beadPop?: number | null;
  className?: string;
  ariaLabel?: string;
  baseLenMm?: number;
}) {
  const hex = threadHex || null;
  const gapRad = clasp ? (clasp === "knot" ? KNOT_GAP_RAD : LOBSTER_GAP_RAD) : 0;
  const nk = baseLenMm ?? braceletTargetLenMm(clasp);

  const items: LayoutItem[] = beadIds.map((id, i) => {
    const b = beadById(id);
    return { key: `${id}-${i}`, sizeMm: b?.sizeMm ?? 8, image: b?.image ?? null };
  });
  const empty = items.length === 0;
  const layoutItems: LayoutItem[] = empty ? [{ key: "empty", sizeMm: 0 }] : items;

  const placements = computeBeadPlacements(layoutItems, nk, "circle", gapRad);
  const r = computeRingRadius(layoutItems, nk, "circle", gapRad);
  const maxBeadPx = placements.reduce((m, p) => Math.max(m, p.radiusPx), 4 * SCALE_PX_PER_MM);

  const W = gapRad > 0 ? computeGapEndpoints(r, "circle", gapRad) : null;
  const T = Math.min(1.8, Math.max(1, r / 60));
  const A = clasp && W ? { x: (W.a.x + W.b.x) / 2, y: (W.a.y + W.b.y) / 2, scale: T } : null;

  const views = computeFitViews(r, "circle", maxBeadPx, A ? 64 * A.scale : 0, null);
  const vb = viewBoxForZoom(views, views.zDef);

  /* محل پیش‌نمایش مهره‌ی بعدی (شبح) */
  let ghost: { x: number; y: number; r: number } | null = null;
  if (showDropHint) {
    const gSize = dropSizeMm ?? 8;
    const withGhost = [...layoutItems, { key: "ghost", sizeMm: gSize }];
    const gp = computeBeadPlacements(withGhost, nk, "circle", gapRad).find((p) => p.item.key === "ghost");
    if (gp) ghost = { x: gp.x, y: gp.y, r: (gSize * SCALE_PX_PER_MM) / 2 };
  }

  const headBeadsSafe: [ClaspEndBead | null, ClaspEndBead | null] = headBeads ?? [null, null];

  return (
    <svg viewBox={vb} className={className} role="img" aria-label={ariaLabel}>
      {/* نخ */}
      {gapRad > 0 ? (
        <path
          d={computeRingPathD(r, "circle", 120, gapRad)}
          fill="none"
          strokeLinecap="round"
          strokeWidth={empty ? 2 : 3}
          strokeDasharray={empty ? "6 6" : undefined}
          className={hex ? undefined : empty ? "stroke-brand/20" : "stroke-[#c9b8a3]"}
          style={threadStrokeStyle(hex, empty) ?? undefined}
        />
      ) : (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={r}
          fill="none"
          strokeLinecap="round"
          strokeWidth={empty ? 2 : 3}
          strokeDasharray={empty ? "6 6" : undefined}
          className={hex ? undefined : empty ? "stroke-brand/20" : "stroke-[#c9b8a3]"}
          style={threadStrokeStyle(hex, empty) ?? undefined}
        />
      )}

      {/* شبح مهره‌ی بعدی */}
      {ghost && (
        <circle
          cx={ghost.x}
          cy={ghost.y}
          r={ghost.r}
          fill="none"
          stroke="#156563"
          strokeWidth={2}
          strokeDasharray="5 4"
          opacity={0.6}
          pointerEvents="none"
          className="animate-pulse motion-reduce:animate-none"
        />
      )}

      {/* مهره‌ها */}
      {placements.map((p, n) => {
        const item = p.item as LayoutItem & { image?: string | null };
        const body = item.image ? (
          <image
            href={item.image}
            x={p.x - p.radiusPx}
            y={p.y - p.radiusPx}
            width={2 * p.radiusPx}
            height={2 * p.radiusPx}
            clipPath="circle(50%)"
            transform={`rotate(${p.rotationDeg} ${p.x} ${p.y})`}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <circle cx={p.x} cy={p.y} r={p.radiusPx} className="fill-brand-light" />
        );
        if (!onBeadClick) return <g key={`${p.item.key}-still`}>{body}</g>;
        return (
          <g
            key={`${p.item.key}-${beadPop === n ? "pop" : "still"}`}
            role="button"
            tabIndex={0}
            data-bead-index={n}
            style={{ touchAction: "none", cursor: "pointer" }}
            aria-label={`مهره‌ی ${(n + 1).toLocaleString("fa-IR")}`}
            aria-pressed={beadPop === n}
            className={`cursor-pointer outline-none ${beadPop === n ? "bead-pop" : ""}`}
            onClick={() => onBeadClick(n)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onBeadClick(n);
              }
            }}
          >
            {body}
          </g>
        );
      })}

      {/* قفل — همیشه وقتی انتخاب شده، حتی با صفر مهره */}
      {clasp && A && W && (
        <ClaspArt
          kind={clasp}
          x={A.x}
          y={A.y}
          scale={A.scale}
          gap={{ a: W.a, b: W.b }}
          down
          threadHex={hex}
          endBeads={headBeadsSafe}
          highlightSlot={highlightSlot ?? null}
          missingSlots={missingSlots ?? []}
          onSlotClick={onSlotClick}
        />
      )}
    </svg>
  );
}

export function BraceletArtwork({ spec, className }: { spec: BraceletDesignSpec; className?: string }) {
  const {
    beadIds, wristMm, threadHex, clasp, model = "plain", leatherHex,
    knotImages, headBeads, highlightSlot, missingSlots, onSlotClick,
    onBeadClick, showDropHint, dropSizeMm, beadPop,
  } = spec;

  if (model !== "plain") {
    return (
      <WovenArtwork
        beadIds={beadIds}
        wristMm={wristMm || DEFAULT_WRIST_MM}
        threadHex={threadHex}
        model={model}
        leatherHex={leatherHex}
        clasp={clasp}
      />
    );
  }

  const legacyHeads: [ClaspEndBead | null, ClaspEndBead | null] =
    headBeads ??
    (knotImages
      ? [{ cover: knotImages[0], sizeMm: null }, { cover: knotImages[1], sizeMm: null }]
      : [null, null]);

  return (
    <PlainBraceletArt
      beadIds={beadIds}
      threadHex={threadHex}
      clasp={clasp}
      headBeads={legacyHeads}
      highlightSlot={highlightSlot}
      missingSlots={missingSlots}
      onSlotClick={onSlotClick}
      onBeadClick={onBeadClick}
      showDropHint={showDropHint}
      dropSizeMm={dropSizeMm}
      beadPop={beadPop}
      className={className ?? "h-full max-h-[760px] w-full max-w-[760px] select-none [-webkit-touch-callout:none]"}
    />
  );
}

/* ------------------------------------------------------------------ */
/* گردنبند — مسیر رندر دقیق اصلی                                       */
/* ------------------------------------------------------------------ */

export function NecklaceArtwork({
  beadIds,
  style,
  threadHex,
  chainHex,
  clasp,
  headBeads,
  onSlotClick,
  highlightSlot,
  missingSlots,
  chainLengthCm = 45,
  chainLinkStyle = "cable",
}: {
  beadIds: number[];
  style: "thread" | "chain";
  threadHex: string;
  chainHex?: string;
  clasp?: ClaspKind | null;
  headBeads?: [ClaspEndBead | null, ClaspEndBead | null];
  onSlotClick?: (slot: number) => void;
  highlightSlot?: number | null;
  missingSlots?: number[];
  chainLengthCm?: number;
  chainLinkStyle?: string;
}) {
  const hex = threadHex || null;
  const items: LayoutItem[] = beadIds.map((id, i) => {
    const b = beadById(id);
    return { key: `${id}-${i}`, sizeMm: b?.sizeMm ?? 8, image: b?.image ?? null };
  });
  const empty = items.length === 0;
  const layoutItems: LayoutItem[] = empty ? [{ key: "empty", sizeMm: 0 }] : items;

  if (style === "chain") {
    const r = computeChainRingRadius(chainLengthCm);
    const placements = computeChainNecklacePlacements(layoutItems, chainLengthCm);
    const maxBeadPx = placements.reduce((m, p) => Math.max(m, p.radiusPx), 4 * SCALE_PX_PER_MM);
    const cp = computeChainClaspPoint(r);
    const views = computeFitViews(r, "ellipse", maxBeadPx, Math.max(40, 0.32 * r), null);
    const vb = viewBoxForZoom(views, views.zDef);
    return (
      <svg viewBox={vb} className="h-full w-full" role="img" aria-label="پیش‌نمایش گردنبند زنجیری">
        <ChainArt d={computeRingPathD(r, "ellipse", 120, 0, true)} linkStyle={chainLinkStyle} hex={chainHex || "#5a5a5f"} />
        <ChainClasp x={cp.x} y={cp.y} size={Math.max(40, 0.32 * r)} />
        {placements.map((p) => {
          const item = p.item as LayoutItem & { image?: string | null };
          return item.image ? (
            <image
              key={p.item.key}
              href={item.image}
              x={p.x - p.radiusPx}
              y={p.y - p.radiusPx}
              width={2 * p.radiusPx}
              height={2 * p.radiusPx}
              clipPath="circle(50%)"
              transform={`rotate(${p.rotationDeg} ${p.x} ${p.y})`}
              preserveAspectRatio="xMidYMid slice"
            />
          ) : (
            <circle key={p.item.key} cx={p.x} cy={p.y} r={p.radiusPx} className="fill-brand-light" />
          );
        })}
      </svg>
    );
  }

  /* گردنبند نخی — بیضی با شکاف ۲۴ درجه و قفل یا خط قفل خاکستری */
  const nk = Math.max(60, 10 * 30); // necklaceFullCm ۳۰ سانت
  const placements = computeBeadPlacements(layoutItems, nk, "ellipse", 0);
  const r = computeRingRadius(layoutItems, nk, "ellipse", 0);
  const maxBeadPx = placements.reduce((m, p) => Math.max(m, p.radiusPx), 4 * SCALE_PX_PER_MM);
  const W = clasp ? computeGapEndpoints(r, "ellipse", 0) : null;
  const T = Math.min(1.8, Math.max(1, r / 60));
  const A = clasp && W ? { x: (W.a.x + W.b.x) / 2, y: (W.a.y + W.b.y) / 2, scale: T } : null;
  const views = computeFitViews(r, "ellipse", maxBeadPx, A ? 64 * A.scale : 0, null);
  const vb = viewBoxForZoom(views, views.zDef);
  const lineEnds = computeClaspEndpoints(r);
  return (
    <svg viewBox={vb} className="h-full w-full" role="img" aria-label="پیش‌نمایش گردنبند">
      <path
        d={computeRingPathD(r, "ellipse")}
        fill="none"
        strokeLinecap="round"
        strokeWidth={empty ? 2 : 3}
        strokeDasharray={empty ? "6 6" : undefined}
        className={hex ? undefined : empty ? "stroke-brand/20" : "stroke-[#c9b8a3]"}
        style={threadStrokeStyle(hex, empty) ?? undefined}
      />
      {clasp && A && W ? (
        <ClaspArt
          kind={clasp}
          x={A.x}
          y={A.y}
          scale={A.scale}
          gap={{ a: W.a, b: W.b }}
          down
          threadHex={hex}
          endBeads={headBeads ?? [null, null]}
          highlightSlot={highlightSlot ?? null}
          missingSlots={missingSlots ?? []}
          onSlotClick={onSlotClick}
        />
      ) : (
        <line x1={lineEnds.a.x} y1={lineEnds.a.y} x2={lineEnds.b.x} y2={lineEnds.b.y} strokeLinecap="round" strokeWidth={5} className="stroke-gray-400" />
      )}
      {placements.map((p) => {
        const item = p.item as LayoutItem & { image?: string | null };
        return item.image ? (
          <image
            key={p.item.key}
            href={item.image}
            x={p.x - p.radiusPx}
            y={p.y - p.radiusPx}
            width={2 * p.radiusPx}
            height={2 * p.radiusPx}
            clipPath="circle(50%)"
            transform={`rotate(${p.rotationDeg} ${p.x} ${p.y})`}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <circle key={p.item.key} cx={p.x} cy={p.y} r={p.radiusPx} className="fill-brand-light" />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* تسبیح — رندر به سبک اصلی                                            */
/* ------------------------------------------------------------------ */

export function TasbihArtwork({
  beadIds,
  threadHex,
  headImage,
  imameImage,
}: {
  beadIds: number[];
  threadHex: string;
  headImage?: string | null;
  imameImage?: string | null;
}) {
  const items: LayoutItem[] = beadIds.map((id, i) => {
    const b = beadById(id);
    return { key: `${id}-${i}`, sizeMm: b?.sizeMm ?? 8, image: b?.image ?? null };
  });
  const layoutItems: LayoutItem[] = items.length ? items : [{ key: "empty", sizeMm: 0 }];
  const r = computeRingRadius(layoutItems, 264, "circle", 0);
  const placements = computeBeadPlacements(layoutItems, 264, "circle", 0);
  const maxBeadPx = placements.reduce((m, p) => Math.max(m, p.radiusPx), 4 * SCALE_PX_PER_MM);
  const views = computeFitViews(r, "circle", maxBeadPx, 64 * 1.4, null);
  const vb = viewBoxForZoom(views, views.zDef);
  const y = CENTER + r;
  return (
    <svg viewBox={vb} className="h-full w-full" role="img" aria-label="پیش‌نمایش تسبیح">
      <circle
        cx={CENTER}
        cy={CENTER}
        r={r}
        fill="none"
        stroke={threadHex}
        strokeWidth={items.length ? 2.6 : 2}
        strokeDasharray={items.length ? undefined : "6 6"}
        style={{ filter: "drop-shadow(0 0 0.6px rgba(0,0,0,0.55))" }}
      />
      {placements.map((p) => {
        const item = p.item as LayoutItem & { image?: string | null };
        return item.image ? (
          <image
            key={p.item.key}
            href={item.image}
            x={p.x - p.radiusPx}
            y={p.y - p.radiusPx}
            width={2 * p.radiusPx}
            height={2 * p.radiusPx}
            clipPath="circle(50%)"
            transform={`rotate(${p.rotationDeg} ${p.x} ${p.y})`}
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <circle key={p.item.key} cx={p.x} cy={p.y} r={p.radiusPx} className="fill-brand-light" />
        );
      })}
      {/* سر تسبیح و امام */}
      <line x1={CENTER} y1={y} x2={CENTER} y2={y + 26} stroke={threadHex} strokeWidth={2.6} strokeLinecap="round" />
      {imameImage && (
        <image
          href={imameImage}
          x={CENTER - 9}
          y={y + 24}
          width={18}
          height={18}
          clipPath="circle(50%)"
          preserveAspectRatio="xMidYMid slice"
        />
      )}
      <line x1={CENTER} y1={y + 42} x2={CENTER} y2={y + 58} stroke={threadHex} strokeWidth={2.2} strokeLinecap="round" />
      {headImage && <image href={headImage} x={CENTER - 8} y={y + 56} width={16} height={30} preserveAspectRatio="xMidYMid slice" />}
      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={CENTER + (i - 1) * 5}
          y1={y + 86}
          x2={CENTER + (i - 1) * 9}
          y2={y + 100 + i * 3}
          stroke={threadHex}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}


/* ------------------------------------------------------------------ */
/* بخش سازگاری با اجزای دیگر سایت (BraceletRenderer، BeadPreview)      */
/* ------------------------------------------------------------------ */

import { memo, useId } from "react";
import { cnImages } from "@/lib/format";

export type Bead = {
  id: string;
  name: string;
  size: number; // 8 | 6 | 4
  color: string;
  color2: string;
  price: number;
};

export type DesignConfig = {
  type: "bracelet" | "necklace" | "rosary";
  style: "single" | "double" | "leather";
  thread: string;
  beads: Bead[];
  clasp?: string;
};

export function parseDesign(json: string | null | undefined): DesignConfig | null {
  if (!json) return null;
  try {
    const cfg = JSON.parse(json);
    if (!cfg?.beads || !Array.isArray(cfg.beads)) return null;
    return cfg as DesignConfig;
  } catch {
    return null;
  }
}

/* ---------- stone surface patterns ---------- */

export type StonePattern =
  | "glassy" // transparent quartz family
  | "banded" // agate layers
  | "speckle" // jasper / granite mix
  | "chatoyant" // tiger eye fibers
  | "flash" // labradorite schiller
  | "glitter" // sunstone sparkles
  | "metallic" // pyrite
  | "matte" // obsidian / howlite
  | "granular" // lapis / sodalite
  | "smooth"; // default jade / aventurine

const PATTERN_HINTS: [RegExp, StonePattern][] = [
  [/عقیق|اپالیت|کارنلین|عقیق خزه|بوتسوانا/i, "banded"],
  [/چشم ببر|شاهین/i, "chatoyant"],
  [/لابرادوریت|لاروکیت/i, "flash"],
  [/سان استون|آونتورین/i, "glitter"],
  [/پیریت/i, "metallic"],
  [/آبسیدین|هائولیت|تورمالین مشکی|عقیق مشکی/i, "matte"],
  [/لاجورد|سودالیت/i, "granular"],
  [/جاسپر|اوناکیت|گرانیت|خزه/i, "speckle"],
  [/کوارتز|آمیتیست|سیترین|فلوریت|مون استون|توت فرنگی|یشم سبز/i, "glassy"],
];

export function patternOf(name: string): StonePattern {
  for (const [re, p] of PATTERN_HINTS) if (re.test(name)) return p;
  return "smooth";
}

/** deterministic pseudo-random from string (stable speckles) */
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex: string, amt: number): string {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (num & 255) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/** pattern overlays drawn inside the bead circle */
function PatternArt({
  pattern,
  cx,
  cy,
  r,
  color,
  color2,
  clipId,
}: {
  pattern: StonePattern;
  cx: number;
  cy: number;
  r: number;
  color: string;
  color2: string;
  clipId: string;
}) {
  const clip = clipId;
  const rnd = seeded(`${clipId}-${pattern}-${cx}${cy}`);
  const dark = shade(color2, -28);
  const light = shade(color, 42);

  if (pattern === "banded") {
    return (
      <g clipPath={`url(#${clip})`}>
        <path
          d={`M ${cx - r * 1.4} ${cy - r * 0.35} Q ${cx} ${cy + r * 0.15} ${cx + r * 1.4} ${cy - r * 0.25}`}
          stroke={light}
          strokeWidth={r * 0.28}
          fill="none"
          opacity="0.45"
        />
        <path
          d={`M ${cx - r * 1.4} ${cy + r * 0.2} Q ${cx} ${cy + r * 0.62} ${cx + r * 1.4} ${cy + r * 0.3}`}
          stroke={dark}
          strokeWidth={r * 0.22}
          fill="none"
          opacity="0.4"
        />
        <path
          d={`M ${cx - r * 1.4} ${cy + r * 0.6} Q ${cx} ${cy + r * 0.95} ${cx + r * 1.4} ${cy + r * 0.65}`}
          stroke={light}
          strokeWidth={r * 0.16}
          fill="none"
          opacity="0.35"
        />
      </g>
    );
  }

  if (pattern === "speckle") {
    return (
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: 9 }).map((_, i) => {
          // rejection sampling (no trig) => identical floats on server & client
          let rx = 1;
          let ry = 1;
          do {
            rx = rnd() * 2 - 1;
            ry = rnd() * 2 - 1;
          } while (rx * rx + ry * ry > 1);
          const pr = r * (0.08 + rnd() * 0.1);
          return (
            <circle
              key={i}
              cx={cx + rx * r * 0.85}
              cy={cy + ry * r * 0.85}
              r={pr}
              fill={i % 2 ? light : dark}
              opacity="0.5"
            />
          );
        })}
      </g>
    );
  }

  if (pattern === "chatoyant") {
    return (
      <g clipPath={`url(#${clip})`} opacity="0.5">
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={cx - r}
            y={cy - r * 0.55 + i * r * 0.52}
            width={r * 2}
            height={r * 0.22}
            rx={r * 0.11}
            fill={i === 1 ? light : dark}
            transform={`rotate(-18 ${cx} ${cy})`}
          />
        ))}
      </g>
    );
  }

  if (pattern === "flash") {
    return (
      <g clipPath={`url(#${clip})`}>
        <path
          d={`M ${cx - r} ${cy + r * 0.1} L ${cx + r * 0.35} ${cy - r} L ${cx + r} ${cy - r * 0.55} L ${cx + r * 0.2} ${cy + r} Z`}
          fill="#9fd8e8"
          opacity="0.5"
          transform={`rotate(${rnd() * 60 - 30} ${cx} ${cy})`}
        />
        <path
          d={`M ${cx - r} ${cy + r * 0.5} L ${cx + r * 0.1} ${cy - r} L ${cx + r * 0.5} ${cy - r} L ${cx - r * 0.4} ${cy + r} Z`}
          fill="#e8c98a"
          opacity="0.35"
        />
      </g>
    );
  }

  if (pattern === "glitter") {
    return (
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: 7 }).map((_, i) => {
          let rx = 1;
          let ry = 1;
          do {
            rx = rnd() * 2 - 1;
            ry = rnd() * 2 - 1;
          } while (rx * rx + ry * ry > 1);
          return (
            <circle
              key={i}
              cx={cx + rx * r * 0.8}
              cy={cy + ry * r * 0.8}
              r={r * 0.055}
              fill={shade(color, 80)}
              opacity="0.9"
            />
          );
        })}
      </g>
    );
  }

  if (pattern === "metallic") {
    return (
      <g clipPath={`url(#${clip})`}>
        <path
          d={`M ${cx - r} ${cy - r * 0.2} Q ${cx} ${cy + r * 0.5} ${cx + r} ${cy - r * 0.1}`}
          stroke={shade(color, 55)}
          strokeWidth={r * 0.3}
          fill="none"
          opacity="0.6"
        />
        <ellipse cx={cx - r * 0.3} cy={cy + r * 0.35} rx={r * 0.3} ry={r * 0.16} fill={light} opacity="0.5" />
      </g>
    );
  }

  if (pattern === "granular") {
    return (
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: 6 }).map((_, i) => {
          let rx = 1;
          let ry = 1;
          do {
            rx = rnd() * 2 - 1;
            ry = rnd() * 2 - 1;
          } while (rx * rx + ry * ry > 1);
          return (
            <circle
              key={i}
              cx={cx + rx * r * 0.75}
              cy={cy + ry * r * 0.75}
              r={r * 0.07}
              fill={shade(color, 46)}
              opacity="0.55"
            />
          );
        })}
        <path
          d={`M ${cx - r * 1.2} ${cy + r * 0.45} Q ${cx} ${cy + r * 0.8} ${cx + r * 1.2} ${cy + r * 0.5}`}
          stroke={light}
          strokeWidth={r * 0.14}
          fill="none"
          opacity="0.3"
        />
      </g>
    );
  }

  if (pattern === "glassy") {
    return (
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={cx + r * 0.28} cy={cy + r * 0.3} rx={r * 0.42} ry={r * 0.2} fill={shade(color, 60)} opacity="0.35" transform={`rotate(-30 ${cx + r * 0.28} ${cy + r * 0.3})`} />
        <ellipse cx={cx - r * 0.35} cy={cy - r * 0.2} rx={r * 0.2} ry={r * 0.1} fill="#ffffff" opacity="0.3" transform={`rotate(-20 ${cx - r * 0.35} ${cy - r * 0.2})`} />
      </g>
    );
  }

  if (pattern === "matte") {
    return (
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={cx + r * 0.15} cy={cy + r * 0.42} rx={r * 0.55} ry={r * 0.3} fill={dark} opacity="0.35" />
      </g>
    );
  }

  return null;
}

/* ---------- single bead sphere ---------- */

function BeadSphere({
  cx,
  cy,
  r,
  color,
  color2,
  id,
  uid,
  onClick,
  selected = false,
  highlight = true,
  pattern,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  color2: string;
  id: string;
  uid: string;
  onClick?: () => void;
  selected?: boolean;
  highlight?: boolean;
  pattern: StonePattern;
}) {
  const gid = `bg-${uid}-${id}`;
  const cid = `pc-${uid}-${id}`;
  return (
    <g
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
      data-testid={`bead-${id}`}
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="78%">
          <stop offset="0%" stopColor={shade(color, 18)} />
          <stop offset="52%" stopColor={color} />
          <stop offset="100%" stopColor={color2} />
        </radialGradient>
        <clipPath id={cid}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      {/* drop shadow */}
      <ellipse cx={cx + r * 0.08} cy={cy + r * 0.98} rx={r * 0.85} ry={r * 0.22} fill="#3d2f1f" opacity="0.14" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      <PatternArt pattern={pattern} cx={cx} cy={cy} r={r} color={color} color2={color2} clipId={cid} />
      {highlight && pattern !== "matte" && (
        <ellipse
          cx={cx - r * 0.32}
          cy={cy - r * 0.38}
          rx={r * 0.3}
          ry={r * 0.18}
          fill="white"
          opacity="0.5"
          transform={`rotate(-25 ${cx - r * 0.32} ${cy - r * 0.38})`}
        />
      )}
      {highlight && (
        <ellipse cx={cx + r * 0.42} cy={cy + r * 0.45} rx={r * 0.14} ry={r * 0.08} fill="white" opacity="0.25" />
      )}
      <circle cx={cx} cy={cy} r={r} fill="black" opacity="0.07" />
      {selected && (
        <circle cx={cx} cy={cy} r={r + 2} fill="none" style={{ stroke: "var(--gold)" }} strokeWidth="1.5" strokeDasharray="3 3" />
      )}
    </g>
  );
}

/** standalone realistic bead preview (library cards, lists) */
export const BeadPreview = memo(function BeadPreview({
  id,
  name,
  color,
  color2,
  size = 44,
}: {
  id: string;
  name: string;
  color: string;
  color2: string;
  size?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden className="drop-shadow-sm">
      <BeadSphere
        id={id}
        uid={uid}
        cx={30}
        cy={28}
        r={21}
        color={color}
        color2={color2}
        pattern={patternOf(name)}
      />
    </svg>
  );
});

/* ---------- metal clasp ---------- */

function Clasp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} data-testid="clasp">
      <circle cx={-7} cy={6} r={4.6} fill="none" stroke="#b8904a" strokeWidth="2.4" />
      <circle cx={7} cy={6} r={4.6} fill="none" stroke="#b8904a" strokeWidth="2.4" />
      <path d="M -7 1.5 Q 0 -7 7 1.5" fill="none" stroke="#c9a35e" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx={0} cy={-2.5} r={2.1} fill="#dcb96f" />
    </g>
  );
}

/* ---------- bracelet ---------- */

function BraceletSvg({
  config,
  width,
  interactive,
  onBeadClick,
  selectedIndex,
  className,
}: {
  config: DesignConfig;
  width: number;
  interactive?: boolean;
  onBeadClick?: (index: number) => void;
  selectedIndex?: number | null;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const beads = config.beads ?? [];
  const view = 320;
  const center = view / 2;
  const unit = 10; // px per mm at this scale
  const rOf = (size: number) => (size / 2) * unit * 0.92;
  const main = beads.length > 0 ? beads : [];
  const maxR = Math.max(...main.map((b) => rOf(b.size)), rOf(8));
  const n = Math.max(main.length, 1);
  // circle radius so beads are tangent
  const theta = Math.PI / n;
  const R = n >= 3 ? maxR / Math.sin(theta) + 2 : maxR * 2.2;
  const clampR = Math.min(R, 110);
  const scale = clampR > 110 ? 110 / R : 1;
  const rr = (b: Bead) => rOf(b.size) * scale;
  const leather = config.style === "leather";

  return (
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className}>
      {/* thread */}
      <circle
        cx={center}
        cy={center}
        r={Math.round(clampR * 100) / 100}
        fill="none"
        stroke={config.thread}
        strokeWidth={leather ? 4.5 : 2.5}
        opacity={0.9}
      />
      {config.style === "double" && (
        <circle
          cx={center}
          cy={center}
          r={Math.round((clampR - maxR * scale - 5) * 100) / 100}
          fill="none"
          stroke={config.thread}
          strokeWidth={2}
          opacity={0.55}
          strokeDasharray="6 5"
        />
      )}
      {main.map((b, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const bx = Math.round((center + clampR * Math.cos(angle)) * 100) / 100;
        const by = Math.round((center + clampR * Math.sin(angle)) * 100) / 100;
        return (
          <BeadSphere
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={Math.round(rr(b) * 100) / 100}
            color={b.color}
            color2={b.color2}
            pattern={patternOf(b.name)}
            onClick={interactive && onBeadClick ? () => onBeadClick(i) : undefined}
            selected={selectedIndex === i}
          />
        );
      })}
      {/* clasp at bottom */}
      {main.length > 0 && (
        <g transform={`translate(${center} ${center + clampR}) scale(${scale > 0.95 ? 1 : scale})`}>
          <Clasp x={0} y={rr(main[0]) * 0.1} s={leather ? 1.15 : 0.9} />
        </g>
      )}
    </svg>
  );
}

/* ---------- necklace ---------- */

function NecklaceSvg({
  config,
  width,
  interactive,
  onBeadClick,
  selectedIndex,
  className,
}: {
  config: DesignConfig;
  width: number;
  interactive?: boolean;
  onBeadClick?: (index: number) => void;
  selectedIndex?: number | null;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const beads = config.beads ?? [];
  const view = 320;
  const unit = 10;
  const rOf = (size: number) => (size / 2) * unit * 0.92;
  const n = Math.max(beads.length, 1);
  const maxR = Math.max(...beads.map((b) => rOf(b.size)), rOf(8));
  const theta = Math.PI / n;
  let R = n >= 3 ? maxR / Math.sin(theta) : maxR * 2.2;
  const maxAllowed = 108;
  if (R > maxAllowed) R = maxAllowed;
  const scale = n >= 3 ? maxR / (Math.sin(theta) * R) : 0.5;
  // arc: full circle minus gap at bottom
  const gap = 1.05; // radians gap at bottom
  const start = Math.PI / 2 + gap / 2;
  const sweep = Math.PI * 2 - gap;
  const center = view / 2 - 10;
  const rr2 = (v: number) => Math.round(v * 100) / 100;
  return (
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className}>
      <circle cx={center} cy={center} r={rr2(R)} fill="none" stroke={config.thread} strokeWidth={2.5} opacity={0.9} strokeDasharray="140 360" strokeDashoffset="120" strokeLinecap="round" />
      {beads.map((b, i) => {
        const angle = start + (i / Math.max(n - 1, 1)) * sweep;
        const bx = rr2(center + R * Math.cos(angle));
        const by = rr2(center + R * Math.sin(angle));
        return (
          <BeadSphere
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={rr2(rOf(b.size) * scale)}
            color={b.color}
            color2={b.color2}
            pattern={patternOf(b.name)}
            onClick={interactive && onBeadClick ? () => onBeadClick(i) : undefined}
            selected={selectedIndex === i}
          />
        );
      })}
      {/* clasp */}
      <circle cx={center} cy={center + R} r={6} fill="none" stroke="#b8904a" strokeWidth={2.5} />
    </svg>
  );
}

/* ---------- rosary ---------- */

function RosarySvg({
  config,
  width,
  interactive,
  onBeadClick,
  selectedIndex,
  className,
}: {
  config: DesignConfig;
  width: number;
  interactive?: boolean;
  onBeadClick?: (index: number) => void;
  selectedIndex?: number | null;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const beads = config.beads ?? [];
  const view = 320;
  const unit = 9;
  const rOf = (size: number) => (size / 2) * unit * 0.9;
  const n = Math.max(beads.length, 1);
  const maxR = Math.max(...beads.map((b) => rOf(b.size)), rOf(8));
  const theta = Math.PI / n;
  let R = n >= 3 ? maxR / Math.sin(theta) : maxR * 2.2;
  const maxAllowed = 86;
  if (R > maxAllowed) R = maxAllowed;
  const scale = n >= 3 ? maxR / (Math.sin(theta) * R) : 0.5;
  const center = view / 2 - 14;
  // tail
  const tailTop = center + R;
  const rr2 = (v: number) => Math.round(v * 100) / 100;
  return (
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className}>
      <circle cx={center} cy={center} r={rr2(R)} fill="none" stroke={config.thread} strokeWidth={2.2} opacity={0.9} />
      {beads.map((b, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const bx = rr2(center + R * Math.cos(angle));
        const by = rr2(center + R * Math.sin(angle));
        return (
          <BeadSphere
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={rr2(rOf(b.size) * scale)}
            color={b.color}
            color2={b.color2}
            pattern={patternOf(b.name)}
            onClick={interactive && onBeadClick ? () => onBeadClick(i) : undefined}
            selected={selectedIndex === i}
          />
        );
      })}
      {/* imam bead + tassel */}
      <BeadSphere id="imam" uid={uid} cx={center} cy={tailTop + 12} r={7} color={beads[0]?.color ?? "#4a6741"} color2={beads[0]?.color2 ?? "#2d4426"} pattern={patternOf(beads[0]?.name ?? "")} highlight={false} />
      <path d={`M ${center} ${tailTop + 19} L ${center} ${tailTop + 40}`} stroke={config.thread} strokeWidth={3} strokeLinecap="round" />
      <g transform={`translate(${center} ${tailTop + 40})`}>
        {[-6, -3, 0, 3, 6].map((dx, i) => (
          <path key={i} d={`M 0 0 L ${dx} ${16 - Math.abs(dx)}`} stroke={config.thread} strokeWidth={2.4} strokeLinecap="round" />
        ))}
        <circle cx={0} cy={2} r={4} fill="#b8904a" />
      </g>
    </svg>
  );
}

export const BraceletRenderer = memo(function BraceletRenderer({
  config,
  width = 320,
  className,
  interactive,
  onBeadClick,
  selectedIndex,
}: {
  config: DesignConfig | null;
  width?: number;
  className?: string;
  interactive?: boolean;
  onBeadClick?: (index: number) => void;
  selectedIndex?: number | null;
}) {
  if (!config || !config.beads?.length) {
    return (
      <svg viewBox="0 0 320 320" width={width} height={width} className={className}>
        <circle cx="160" cy="160" r="92" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth={2.5} strokeDasharray="7 7" />
        <g transform="translate(160 252)">
          <Clasp x={0} y={0} s={1} />
        </g>
        <circle cx="160" cy="160" r="10" fill="currentColor" opacity="0.12" />
      </svg>
    );
  }
  if (config.type === "necklace") {
    return (
      <NecklaceSvg
        config={config}
        width={width}
        className={className}
        interactive={interactive}
        onBeadClick={onBeadClick}
        selectedIndex={selectedIndex}
      />
    );
  }
  if (config.type === "rosary") {
    return (
      <RosarySvg
        config={config}
        width={width}
        className={className}
        interactive={interactive}
        onBeadClick={onBeadClick}
        selectedIndex={selectedIndex}
      />
    );
  }
  return (
    <BraceletSvg
      config={config}
      width={width}
      className={className}
      interactive={interactive}
      onBeadClick={onBeadClick}
      selectedIndex={selectedIndex}
    />
  );
});
