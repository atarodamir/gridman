"use client";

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
        <circle cx={cx} cy={cy} r={r + 2} fill="none" stroke="#c8a25e" strokeWidth="1.5" strokeDasharray="3 3" />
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
