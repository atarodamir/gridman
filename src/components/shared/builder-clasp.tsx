"use client";

/**
 * رندر قفل‌ها — پرت‌شده‌ی ۱:۱ از کامپوننت اصلی سایت (ماژول 62181/7902)
 *
 * هندسه‌ی قفل بافت (knot):
 *   - طول میله = min(طول شکاف, 34) هنگام داشتن شکاف، وگرنه 30×scale
 *   - ارتفاع گره = 11×scale، بالا و پایین میله با خطوط بافت (تعداد = max(3, round(len/5)))
 *   - مهره‌های سر قفل بیرون میله: چپ = left−r−0.5، راست = right+r+0.5
 *   - مرکز جای مهره‌ها ۴۰×scale بالاتر از مرکز گره (با چرخش ۱۸۰ درجه پایین می‌افتد)
 *   - دنباله‌ها: منحنی درجه‌۳ از بالای میله به جای مهره
 *
 * هندسه‌ی قفل طوطی (lobster):
 *   - طول میله = min(طول شکاف, 30×scale)، حلقه در انتهای راست به شعاع max(2.6, 0.17n)
 *   - بدنه‌ی فنری به پهنای 0.74n و بلندی max(3.6, 0.17n) با رنگ #aeb4bd و خط #5b616b
 */

import * as React from "react";
import { shadeHex } from "./builder-geometry";

export interface ClaspEndBead {
  cover: string | null;
  sizeMm: number | null;
}

export interface GapEnds {
  a: { x: number; y: number };
  b: { x: number; y: number };
}

export interface ClaspArtProps {
  kind: "knot" | "lobster";
  x: number;
  y: number;
  scale?: number;
  threadHex?: string | null;
  endBeads?: [ClaspEndBead | null, ClaspEndBead | null];
  highlightSlot?: number | null;
  missingSlots?: number[];
  gap?: GapEnds | null;
  onSlotClick?: (slot: number) => void;
  onSlotPointerDown?: (slot: number, e: React.PointerEvent) => void;
}

/** شعاع جای مهره‌ی سر قفل — عین فرمول اصلی: min(13, max(6, سایز×1.25)) */
function slotRadius(bead: ClaspEndBead | null): number {
  return Math.min(13, Math.max(6, (bead?.sizeMm ?? 8) * 1.25));
}

/** بدنه‌ی قفل (بافت یا طوطی) — پرت دقیق تابع l اصلی */
export function ClaspBody({
  kind,
  x,
  y,
  scale = 1,
  threadHex,
  endBeads = [null, null],
  highlightSlot = null,
  missingSlots = [],
  gap = null,
  onSlotClick,
  onSlotPointerDown,
}: ClaspArtProps) {
  const h = threadHex ?? "#b9946b"; // رنگ نخ — پیش‌فرض اصلی
  const p = shadeHex(h, -0.4); // سایه‌ی تیره
  const f = shadeHex(h, 0.35); // سایه‌ی روشن

  /* ------------------------- قفل طوطی ------------------------- */
  if (kind === "lobster") {
    const gapLen = gap ? Math.hypot(gap.b.x - gap.a.x, gap.b.y - gap.a.y) : 0;
    const n = gap ? Math.min(gapLen, 30 * scale) : 28 * scale;
    const mx = gap ? (gap.a.x + gap.b.x) / 2 : x;
    const my = gap ? (gap.a.y + gap.b.y) / 2 : y - 9 * scale;
    const left = mx - n / 2;
    const ringR = Math.max(2.6, 0.17 * n);
    const bodyW = 0.74 * n;
    const bodyH = Math.max(3.6, 0.17 * n);
    const ringX = left + n - ringR;
    const FILL = "#aeb4bd";
    const STROKE = "#5b616b";
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {gap && gapLen > n + 0.5 && (
          <g>
            {[
              { from: gap.a, to: { x: left, y: my } },
              { from: gap.b, to: { x: left + n, y: my } },
            ].map(({ from, to }, i) => (
              <g key={i}>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={p} strokeWidth={4} />
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={h} strokeWidth={2.4} />
              </g>
            ))}
          </g>
        )}
        {!gap && (
          <g>
            {[left, left + n].map((lx) => (
              <g key={lx}>
                <line x1={lx} y1={my} x2={lx} y2={y} stroke={p} strokeWidth={4} />
                <line x1={lx} y1={my} x2={lx} y2={y} stroke={h} strokeWidth={2.4} />
              </g>
            ))}
          </g>
        )}
        {/* حلقه‌ی اتصال */}
        <circle cx={ringX} cy={my} r={ringR} stroke={STROKE} strokeWidth={2.8} />
        <circle cx={ringX} cy={my} r={ringR} stroke={FILL} strokeWidth={1.3} />
        {/* بدنه‌ی فنری */}
        <path
          d={`M ${left} ${my} C ${left + 0.05 * bodyW} ${my - 1.1 * bodyH}, ${left + 0.5 * bodyW} ${my - 1.3 * bodyH}, ${left + 0.95 * bodyW} ${my - 0.55 * bodyH} C ${left + 1.02 * bodyW} ${my - 0.2 * bodyH}, ${left + 0.98 * bodyW} ${my + 0.2 * bodyH}, ${left + 0.9 * bodyW} ${my + 0.45 * bodyH} C ${left + 0.5 * bodyW} ${my + 1.2 * bodyH}, ${left + 0.05 * bodyW} ${my + 1.1 * bodyH}, ${left} ${my} Z`}
          fill={FILL}
          stroke={STROKE}
          strokeWidth={1.3}
        />
        {/* شیار داخلی */}
        <path
          d={`M ${left + 0.3 * bodyW} ${my + 0.1 * bodyH} C ${left + 0.5 * bodyW} ${my - 0.5 * bodyH}, ${left + 0.8 * bodyW} ${my - 0.35 * bodyH}, ${left + 0.92 * bodyW} ${my + 0.05 * bodyH}`}
          stroke={STROKE}
          strokeWidth={1.1}
        />
        {/* اهرم بالا */}
        <rect
          x={left + 0.18 * bodyW}
          y={my - 1.55 * bodyH}
          width={0.3 * bodyW}
          height={0.55 * bodyH}
          rx={0.25 * bodyH}
          fill={FILL}
          stroke={STROKE}
          strokeWidth={1}
        />
        {/* محور */}
        <circle cx={left + 0.08 * bodyW} cy={my} r={1.1} fill={STROKE} />
      </g>
    );
  }

  /* ------------------------- قفل بافت ------------------------- */
  const gapLen = gap ? Math.hypot(gap.b.x - gap.a.x, gap.b.y - gap.a.y) : 0;
  const bx = gap ? (gap.a.x + gap.b.x) / 2 : x;
  const barLen = (gap ? Math.min(gapLen, 34) : 30) * (gap ? 1 : scale);
  const knotH = 11 * scale;
  const my = gap ? (gap.a.y + gap.b.y) / 2 : y - knotH / 2 - 5 * scale;
  const left = bx - barLen / 2;
  const right = bx + barLen / 2;
  const top = my - knotH / 2;
  const slotY = my - 40 * scale;
  const rL = slotRadius(endBeads[0] ?? null);
  const rR = slotRadius(endBeads[1] ?? null);
  const slots: {
    slot: number;
    r: number;
    bead: ClaspEndBead | null;
    beadX: number;
    start: { x: number; y: number };
    side: number;
  }[] = [
    { slot: 0, r: rL, bead: endBeads[0] ?? null, beadX: bx - rL - 0.5, start: { x: left + 2.5 * scale, y: top }, side: -1 },
    { slot: 1, r: rR, bead: endBeads[1] ?? null, beadX: bx + rR + 0.5, start: { x: right - 2.5 * scale, y: top }, side: 1 },
  ];
  const lines = Math.max(3, Math.round(barLen / 5));

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* اتصال نخ از دو سر شکاف به میله */}
      {gap && gapLen > barLen + 0.5 && (
        <g fill="none">
          {[
            { from: gap.a, to: { x: left, y: my } },
            { from: gap.b, to: { x: right, y: my } },
          ].map(({ from, to }, i) => (
            <g key={i}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={p} strokeWidth={4} />
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={h} strokeWidth={2.4} />
            </g>
          ))}
        </g>
      )}
      {!gap && (
        <g fill="none">
          {[left + 3 * scale, right - 3 * scale].map((lx) => (
            <g key={lx}>
              <line x1={lx} y1={my + knotH / 2} x2={lx} y2={y} stroke={p} strokeWidth={4} />
              <line x1={lx} y1={my + knotH / 2} x2={lx} y2={y} stroke={h} strokeWidth={2.4} />
            </g>
          ))}
        </g>
      )}

      {/* جای مهره‌های سر قفل + دنباله‌ها */}
      {slots.map(({ slot, r, bead, beadX, start, side }) => {
        const knotEndX = beadX + side * (r + 1.5);
        const tailD = `M ${start.x} ${start.y} C ${start.x + 20 * side * scale} ${top - 14 * scale}, ${knotEndX + 22 * side * scale} ${slotY + 16 * scale}, ${knotEndX} ${slotY}`;
        return (
          <g
            key={slot}
            data-clasp-slot={slot}
            onPointerDown={onSlotPointerDown ? (e) => onSlotPointerDown(slot, e) : undefined}
            onClick={onSlotClick ? () => onSlotClick(slot) : undefined}
            style={onSlotClick ? { cursor: "pointer", touchAction: "none" } : undefined}
            role={onSlotClick ? "button" : undefined}
            aria-label={onSlotClick ? `مهره‌ی ${slot === 0 ? "چپ" : "راست"} سر قفل` : undefined}
          >
            {onSlotClick && <circle cx={beadX} cy={slotY} r={r + 8} fill="transparent" />}
            <path d={tailD} fill="none" stroke={p} strokeWidth={4} />
            <path d={tailD} fill="none" stroke={h} strokeWidth={2.4} />
            {bead ? (
              <>
                <circle cx={beadX} cy={slotY} r={r} className="fill-brand-light" stroke={p} strokeWidth={0.8} />
                {bead.cover && (
                  <image
                    href={bead.cover}
                    x={beadX - r}
                    y={slotY - r}
                    width={2 * r}
                    height={2 * r}
                    clipPath="circle(50%)"
                  />
                )}
              </>
            ) : (
              <circle cx={beadX} cy={slotY} r={r} fill="none" stroke="#b9b2a8" strokeWidth={1.6} strokeDasharray="3 3" />
            )}
            <circle cx={knotEndX} cy={slotY} r={2.2} fill={p} />
            {highlightSlot === slot && (
              <circle cx={beadX} cy={slotY} r={r + 3.5} fill="none" stroke="#2f7d6a" strokeWidth={2.2} />
            )}
            {!bead && highlightSlot !== slot && missingSlots.includes(slot) && (
              <circle
                cx={beadX}
                cy={slotY}
                r={r + 5}
                fill="none"
                stroke="#DC2626"
                strokeWidth={2.6}
                strokeLinecap="round"
                className="animate-pulse motion-reduce:animate-none"
              />
            )}
          </g>
        );
      })}

      {/* میله‌ی بافته */}
      <g>
        <rect x={left} y={top} width={barLen} height={knotH} rx={3 * scale} fill={h} stroke={p} strokeWidth={1.4} />
        {Array.from({ length: lines }, (_, i) => {
          const cx = left + ((i + 0.5) * barLen) / lines;
          return (
            <g key={i}>
              <line x1={cx - 1.2} y1={top + 1.5} x2={cx + 1.2} y2={top + knotH - 1.5} stroke={p} strokeWidth={1.4} />
              <line x1={cx - 0.2} y1={top + 1.5} x2={cx + 2.2} y2={top + knotH - 1.5} stroke={f} strokeWidth={0.7} opacity={0.75} />
            </g>
          );
        })}
        {[left, right].map((lx) => (
          <line key={lx} x1={lx} y1={top + 1.5} x2={lx} y2={top + knotH - 1.5} stroke={p} strokeWidth={2.4} />
        ))}
      </g>
    </g>
  );
}

/**
 * قفل با چرخش ۱۸۰ درجه — پرت دقیق ماژول 7902 اصلی:
 * در بیلدر همیشه down=true است تا قفل زیر حلقه بیفتد.
 */
export function ClaspArt(props: ClaspArtProps & { down?: boolean }) {
  const { down = false, ...rest } = props;
  if (!down) return <ClaspBody {...rest} />;
  const mirroredGap = rest.gap
    ? {
        a: { x: 2 * rest.x - rest.gap.a.x, y: 2 * rest.y - rest.gap.a.y },
        b: { x: 2 * rest.x - rest.gap.b.x, y: 2 * rest.y - rest.gap.b.y },
      }
    : null;
  return (
    <g transform={`rotate(180 ${rest.x} ${rest.y})`}>
      <ClaspBody {...rest} gap={mirroredGap} />
    </g>
  );
}

/* ------------------------- زنجیر گردنبند ------------------------- */

const CHAIN_STYLES: Record<string, { width: number; dash?: string; cap: "round" | "butt" }> = {
  cable: { width: 6, dash: "7 3", cap: "round" },
  figaro: { width: 6.5, dash: "11 3 4 3", cap: "round" },
  rope: { width: 7, dash: "2.2 1.6", cap: "butt" },
  box: { width: 6, dash: "6 1.2", cap: "butt" },
  snake: { width: 6, cap: "round" },
  ball: { width: 7, dash: "0.1 8", cap: "round" },
};

/** مسیر زنجیر — پرت دقیق رندر زنجیر اصلی */
export function ChainArt({ d, linkStyle, hex }: { d: string; linkStyle: string; hex: string }) {
  const st = CHAIN_STYLES[linkStyle] ?? CHAIN_STYLES.cable;
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={shadeHex(hex, -0.45)} strokeWidth={st.width + 1.6} strokeLinecap="round" />
      <path d={d} stroke={hex} strokeWidth={st.width} strokeDasharray={st.dash} strokeLinecap={st.cap} />
      <path d={d} stroke={shadeHex(hex, 0.6)} strokeWidth={0.3 * st.width} strokeDasharray={st.dash} strokeLinecap={st.cap} opacity={0.8} />
    </g>
  );
}

/** قفل زنجیر — پرت دقیق ChainClasp اصلی */
export function ChainClasp({
  x,
  y,
  size,
  image,
}: {
  x: number;
  y: number;
  size: number;
  image?: string | null;
}) {
  if (image) {
    return (
      <image
        href={image}
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }
  const a = 0.22 * size;
  return (
    <g stroke="#7d7d80" strokeWidth={0.07 * size} fill="none" strokeLinecap="round">
      <circle cx={x - 1.2 * a} cy={y} r={0.8 * a} />
      <ellipse cx={x + 0.5 * a} cy={y} rx={1.5 * a} ry={0.95 * a} fill="#d8d8dc" />
    </g>
  );
}
