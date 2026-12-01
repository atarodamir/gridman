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

function BeadCircle({
  cx,
  cy,
  r,
  color,
  color2,
  id,
  uid,
  onClick,
  highlight = true,
  selected = false,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  color2: string;
  id: string;
  uid: string;
  onClick?: () => void;
  highlight?: boolean;
  selected?: boolean;
}) {
  const gid = `bg-${uid}-${id}`;
  return (
    <g
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
      data-testid={`bead-${id}`}
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={color} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={color2} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      {highlight && (
        <ellipse cx={cx - r * 0.32} cy={cy - r * 0.38} rx={r * 0.32} ry={r * 0.2} fill="white" opacity="0.55" transform={`rotate(-25 ${cx - r * 0.32} ${cy - r * 0.38})`} />
      )}
      <circle cx={cx} cy={cy} r={r} fill="black" opacity="0.08" />
      {selected && <circle cx={cx} cy={cy} r={r + 2} fill="none" stroke="#c8a25e" strokeWidth="1.5" strokeDasharray="3 3" />}
    </g>
  );
}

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
  const uid = useId();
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

  return (
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className} dir="ltr">
      {/* thread */}
      <circle cx={center} cy={center} r={Math.round(clampR * 100) / 100} fill="none" stroke={config.thread} strokeWidth={config.style === "leather" ? 4.5 : 2.5} opacity={0.9} />
      {config.style === "double" && (
        <circle cx={center} cy={center} r={Math.round((clampR - maxR * scale - 5) * 100) / 100} fill="none" stroke={config.thread} strokeWidth={2} opacity={0.55} strokeDasharray="6 5" />
      )}
      {main.map((b, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const bx = Math.round((center + clampR * Math.cos(angle)) * 100) / 100;
        const by = Math.round((center + clampR * Math.sin(angle)) * 100) / 100;
        return (
          <BeadCircle
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={Math.round(rr(b) * 100) / 100}
            color={b.color}
            color2={b.color2}
            onClick={interactive && onBeadClick ? () => onBeadClick(i) : undefined}
            selected={selectedIndex === i}
          />
        );
      })}
    </svg>
  );
}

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
  const uid = useId();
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
  // arc from angle 210deg to 330deg (bottom opening) — actually necklace: full circle minus gap at bottom
  const gap = 1.05; // radians gap at bottom
  const start = Math.PI / 2 + gap / 2;
  const sweep = Math.PI * 2 - gap;
  const center = view / 2 - 10;
  const rr2 = (v: number) => Math.round(v * 100) / 100;
  return (
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className} dir="ltr">
      <circle cx={center} cy={center} r={rr2(R)} fill="none" stroke={config.thread} strokeWidth={2.5} opacity={0.9} strokeDasharray="140 360" strokeDashoffset="120" strokeLinecap="round" />
      {beads.map((b, i) => {
        const angle = start + (i / Math.max(n - 1, 1)) * sweep;
        const bx = rr2(center + R * Math.cos(angle));
        const by = rr2(center + R * Math.sin(angle));
        return (
          <BeadCircle
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={rr2(rOf(b.size) * scale)}
            color={b.color}
            color2={b.color2}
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
  const uid = useId();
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
    <svg viewBox={`0 0 ${view} ${view}`} width={width} height={width} className={className} dir="ltr">
      <circle cx={center} cy={center} r={rr2(R)} fill="none" stroke={config.thread} strokeWidth={2.2} opacity={0.9} />
      {beads.map((b, i) => {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const bx = rr2(center + R * Math.cos(angle));
        const by = rr2(center + R * Math.sin(angle));
        return (
          <BeadCircle
            key={b.id}
            id={b.id}
            uid={uid}
            cx={bx}
            cy={by}
            r={rr2(rOf(b.size) * scale)}
            color={b.color}
            color2={b.color2}
            onClick={interactive && onBeadClick ? () => onBeadClick(i) : undefined}
            selected={selectedIndex === i}
          />
        );
      })}
      {/* tassel */}
      <path d={`M ${center} ${tailTop} L ${center} ${tailTop + 34}`} stroke={config.thread} strokeWidth={3} strokeLinecap="round" />
      <g transform={`translate(${center} ${tailTop + 34})`}>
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
      <svg viewBox="0 0 320 320" width={width} height={width} className={className} dir="ltr">
        <circle cx="160" cy="160" r="92" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth={2.5} strokeDasharray="7 7" />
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
