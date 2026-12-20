import React from 'react';
import {
  type AvatarFrameId,
  type BuyerProfileStyle,
  NAME_PALETTES,
} from '../utils/buyerProfileStyle';

interface EmbroideredAvatarProps {
  photoUrl?: string;
  label: string;
  frame: AvatarFrameId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  xs: { box: 'w-8 h-8', img: 'w-6 h-6', text: 'text-[10px]' },
  sm: { box: 'w-12 h-12', img: 'w-9 h-9', text: 'text-base' },
  md: { box: 'w-16 h-16', img: 'w-12 h-12', text: 'text-xl' },
  lg: { box: 'w-20 h-20', img: 'w-[58px] h-[58px]', text: 'text-2xl' },
} as const;

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function buildScallopPath(
  cx: number,
  cy: number,
  rBase: number,
  rTip: number,
  lobes: number
): string {
  const step = 360 / lobes;
  const parts: string[] = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = i * step;
    const aMid = a0 + step / 2;
    const a1 = a0 + step;
    const p0 = polar(cx, cy, rBase, a0);
    const pm = polar(cx, cy, rTip, aMid);
    const p1 = polar(cx, cy, rBase, a1);
    if (i === 0) {
      parts.push(`M ${p0.x} ${p0.y}`);
    }
    parts.push(`Q ${pm.x} ${pm.y} ${p1.x} ${p1.y}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

function getRingAngles(count: number, offsetDeg = 0): number[] {
  return Array.from({ length: count }, (_, i) => offsetDeg + (360 / count) * i);
}

// Precomputed scallop paths for crisp, zero-recompute rendering
const LACE_SCALLOP_16 = buildScallopPath(50, 50, 41.5, 49.5, 16);
const LACE_SCALLOP_14 = buildScallopPath(50, 50, 41.2, 48.8, 14);
const CLOUD_SCALLOP_12 = buildScallopPath(50, 50, 40.5, 49.8, 12);
const BEAR_LACE_16 = buildScallopPath(50, 52, 40.8, 46.8, 16);

function Sparkle({
  x,
  y,
  s = 1,
  fill = '#fff7d6',
  stroke = '#ec4899',
  className = 'avatar-twinkle',
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
  stroke?: string;
  className?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className={className}
        d="M0,-6.5 L1.7,-1.7 L6.5,0 L1.7,1.7 L0,6.5 L-1.7,1.7 L-6.5,0 L-1.7,-1.7 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
    </g>
  );
}

function MiniHeart({
  x,
  y,
  s = 1,
  rot = 0,
  fill = '#ff5c8a',
  stroke = '#fff',
  glow = false,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  fill?: string;
  stroke?: string;
  glow?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M0,5.5 C-9.5,-0.5 -8.8,-9.2 0,-3.5 C8.8,-9.2 9.5,-0.5 0,5.5 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {glow && <circle cx="-2.8" cy="-2.8" r="1.2" fill="#ffe4ec" />}
    </g>
  );
}

function MiniBow({
  x,
  y,
  s = 1,
  rot = 0,
  fill = '#fda4af',
  knot = '#ec4899',
  stroke = '#9d174d',
  tails = false,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  fill?: string;
  knot?: string;
  stroke?: string;
  tails?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {tails && (
        <>
          <path
            d="M-1.5,1.5 L-9.5,11.5 L-6,8.5 L-11,9.5 L-3.5,0 Z"
            fill={knot}
            stroke={stroke}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M1.5,1.5 L9.5,11.5 L6,8.5 L11,9.5 L3.5,0 Z"
            fill={knot}
            stroke={stroke}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </>
      )}
      <path
        d="M0,0 Q-9,-9 -10,0 Q-7,6.5 0,1.5 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M0,0 Q9,-9 10,0 Q7,6.5 0,1.5 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="0.5" r="2.5" fill={knot} stroke={stroke} strokeWidth="1" />
    </g>
  );
}

function MiniDaisy({
  x,
  y,
  s = 1,
  petal = '#fffdf7',
  center = '#facc15',
  stroke = '#a16207',
}: {
  x: number;
  y: number;
  s?: number;
  petal?: string;
  center?: string;
  stroke?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const p = polar(0, 0, 3.8, a);
        return (
          <circle
            key={a}
            cx={p.x}
            cy={p.y}
            r="2.45"
            fill={petal}
            stroke={stroke}
            strokeWidth="0.45"
          />
        );
      })}
      <circle cx="0" cy="0" r="2.6" fill={center} stroke={stroke} strokeWidth="0.55" />
      <circle cx="-0.7" cy="-0.7" r="0.6" fill="#fef9c3" />
    </g>
  );
}

function MiniRosebud({
  x,
  y,
  s = 1,
  petal = '#fb7185',
  inner = '#ffe4ec',
}: {
  x: number;
  y: number;
  s?: number;
  petal?: string;
  inner?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-2.8" cy="1.8" rx="3.2" ry="1.8" transform="rotate(-35 -2.8 1.8)" fill="#4ade80" stroke="#166534" strokeWidth="0.6" />
      <ellipse cx="2.8" cy="1.8" rx="3.2" ry="1.8" transform="rotate(35 2.8 1.8)" fill="#4ade80" stroke="#166534" strokeWidth="0.6" />
      <circle cx="0" cy="0" r="3.4" fill={petal} stroke="#9d174d" strokeWidth="0.65" />
      <path d="M-1.8,-0.2 C-1,-2.2 1.8,-1.8 1.6,0.6 C1.2,2.2 -1.2,2 -1.5,0.4" fill="none" stroke={inner} strokeWidth="0.95" strokeLinecap="round" />
    </g>
  );
}

function CrossStitch({
  x,
  y,
  s = 2.1,
  color = '#f59e0b',
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
}) {
  return (
    <g stroke={color} strokeWidth="1.2" strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );
}

function MiniStrawberry({
  x,
  y,
  s = 1,
  rot = -16,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M0,-5.5 C7.5,-5.5 9.2,3.5 0,11.2 C-9.2,3.5 -7.5,-5.5 0,-5.5 Z"
        fill="#fb3765"
        stroke="#881337"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M-6.2,-4.5 L-2,-2.2 L0,-5.2 L2,-2.2 L6.2,-4.5 L2.8,-7.8 L0,-5.8 L-2.8,-7.8 Z"
        fill="#4ade80"
        stroke="#166534"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="-3" cy="1.2" r="0.85" fill="#fff7d6" />
      <circle cx="3" cy="1.2" r="0.85" fill="#fff7d6" />
      <circle cx="0" cy="4.2" r="0.85" fill="#fff7d6" />
      <circle cx="-2.1" cy="6.6" r="0.7" fill="#fff7d6" />
      <circle cx="2.1" cy="6.6" r="0.7" fill="#fff7d6" />
      <ellipse cx="-3.6" cy="-1.4" rx="1.1" ry="2.2" transform="rotate(18 -3.6 -1.4)" fill="#ffe4ec" opacity="0.55" />
    </g>
  );
}

function LeafPair({
  x,
  y,
  rot = 0,
  s = 1,
  fill1 = '#84cc16',
  fill2 = '#a3e635',
}: {
  x: number;
  y: number;
  rot?: number;
  s?: number;
  fill1?: string;
  fill2?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0,2 Q-5.5,-3.5 -1,-9.5 Q4.5,-3.5 0,2 Z" fill={fill1} stroke="#365314" strokeWidth="0.95" strokeLinejoin="round" />
      <path d="M0,2 Q5.5,-2.5 8,-7.5 Q1,-6.5 0,2 Z" fill={fill2} stroke="#365314" strokeWidth="0.9" strokeLinejoin="round" />
      <line x1="0" y1="1.2" x2="-0.5" y2="-6.2" stroke="#ecfccb" strokeWidth="0.6" strokeLinecap="round" />
    </g>
  );
}

export function EmbroideredAvatar({
  photoUrl,
  label,
  frame,
  size = 'md',
}: EmbroideredAvatarProps) {
  const dim = SIZE_MAP[size];
  const initial = (label || '?').replace(/^@/, '').slice(0, 1).toUpperCase();

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${dim.box}`}
    >
      {/* Rich Animated Hand-Embroidered Inline SVG Frame */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
        aria-hidden="true"
      >
        {/* 1. HATI BERSINAR — Glowing Pearl Lace, Twin Hearts, Satin Bow & Orbiting Gems */}
        {frame === 'heart-sparkle' && (
          <g className="avatar-aura-pink">
            {/* Scalloped rose eyelet lace halo */}
            <path
              d={LACE_SCALLOP_16}
              fill="none"
              stroke="#ffe4ec"
              strokeWidth="2.2"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            {/* Alternating pearl & pink seed beads around scallop */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(16).map((deg, i) => {
                const p = polar(50, 50, 47.4, deg);
                return (
                  <circle
                    key={deg}
                    cx={p.x}
                    cy={p.y}
                    r={i % 2 === 0 ? 1.85 : 1.25}
                    fill={i % 2 === 0 ? '#fff5f8' : '#fda4af'}
                    stroke={i % 2 === 0 ? '#db2777' : '#fff'}
                    strokeWidth="0.6"
                  />
                );
              })}
            </g>
            {/* Lush dual satin pink embroidery ring */}
            <circle cx="50" cy="50" r="41.5" fill="none" stroke="#ff5c8a" strokeWidth="4.2" />
            <circle
              cx="50"
              cy="50"
              r="38.2"
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.5"
              strokeDasharray="2.5 5.5"
              strokeLinecap="round"
              className="avatar-spin-reverse"
            />
            <circle
              cx="50"
              cy="50"
              r="43.8"
              fill="none"
              stroke="#fda4af"
              strokeWidth="1.8"
              strokeDasharray="9 5"
              strokeLinecap="round"
              className="avatar-spin-slow"
            />
            {/* Orbiting jewel trio (heart, pearl, star) */}
            <g className="avatar-orbit-viewbox">
              <circle cx="50" cy="3.5" r="3.2" fill="#fff5f8" stroke="#ec4899" strokeWidth="1.1" />
              <MiniHeart x={50} y={96.5} s={0.68} fill="#fb3765" stroke="#fff" glow />
              <g transform="translate(96.5 50) scale(0.75)">
                <path
                  d="M0,-5.5 L1.5,-1.5 L5.5,0 L1.5,1.5 L0,5.5 L-1.5,1.5 L-5.5,0 L-1.5,-1.5 Z"
                  fill="#fde047"
                  stroke="#db2777"
                  strokeWidth="0.9"
                />
              </g>
              <circle cx="3.5" cy="50" r="2.1" fill="#fde047" stroke="#fff" strokeWidth="0.7" />
            </g>
            {/* Twin glossy embroidered hearts top-left */}
            <g className="avatar-float">
              <MiniHeart x={16.5} y={17.5} s={1.12} rot={-18} fill="#ff4d7d" stroke="#fff" glow />
              <MiniHeart x={28.5} y={9.5} s={0.62} rot={16} fill="#fda4af" stroke="#fff" />
            </g>
            {/* Tiny rosebud accent bottom-left */}
            <g className="avatar-pulse-soft">
              <MiniRosebud x={16} y={80} s={0.95} petal="#fb7185" inner="#fff5f8" />
            </g>
            {/* Rich multi-loop satin bow with tails bottom-right */}
            <g className="avatar-float">
              <MiniBow x={80.5} y={79.5} s={1.08} rot={-22} fill="#fda4af" knot="#ec4899" stroke="#9d174d" tails />
            </g>
            {/* Corner diamond sparkles */}
            <Sparkle x={84} y={16} s={1.15} fill="#fff7d6" stroke="#fb7185" className="avatar-twinkle" />
            <Sparkle x={91} y={32} s={0.62} fill="#ffe4ec" stroke="#ec4899" className="avatar-twinkle-delay" />
            <Sparkle x={10} y={40} s={0.58} fill="#fff7d6" stroke="#ec4899" className="avatar-twinkle-delay" />
            <Sparkle x={30} y={91} s={0.68} fill="#ffe4ec" stroke="#db2777" className="avatar-twinkle" />
          </g>
        )}

        {/* 2. MAHKOTA RENDA — Royal Princess Lace, Jeweled Tiara, Filigree & Heart Lockets */}
        {frame === 'lace-royal' && (
          <g className="avatar-aura-warm">
            {/* Scalloped champagne lace doily */}
            <path
              d={LACE_SCALLOP_16}
              fill="none"
              stroke="#fffaf0"
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            {/* Alternating gold beads & pink jewels on scallop tips */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(16, 11.25).map((deg, i) => {
                const p = polar(50, 50, 47.2, deg);
                return (
                  <circle
                    key={deg}
                    cx={p.x}
                    cy={p.y}
                    r={i % 2 === 0 ? 1.85 : 1.3}
                    fill={i % 2 === 0 ? '#fde047' : '#f9a8d4'}
                    stroke="#b45309"
                    strokeWidth="0.6"
                  />
                );
              })}
            </g>
            {/* Antique gold & blush satin rings */}
            <circle cx="50" cy="50" r="41.8" fill="none" stroke="#eab308" strokeWidth="3.6" />
            <circle cx="50" cy="50" r="38.8" fill="none" stroke="#fbcfe8" strokeWidth="2" strokeDasharray="3.5 3.5" strokeLinecap="round" className="avatar-spin-reverse" />
            <circle cx="50" cy="50" r="44.2" fill="none" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="8 4" className="avatar-spin-slow" />
            {/* Cute jeweled princess tiara perched on top */}
            <g className="avatar-float">
              <g transform="translate(50 7.5)">
                <path
                  d="M-15,5 L-17.5,-6 L-7.5,0 L0,-11 L7.5,0 L17.5,-6 L15,5 Z"
                  fill="#fde047"
                  stroke="#92400e"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
                <path d="M-15,5 L15,5" stroke="#fff7d6" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="-17.5" cy="-6.8" r="2" fill="#fffaf0" stroke="#92400e" strokeWidth="0.8" />
                <circle cx="0" cy="-11.8" r="2.4" fill="#fffaf0" stroke="#92400e" strokeWidth="0.85" />
                <circle cx="17.5" cy="-6.8" r="2" fill="#fffaf0" stroke="#92400e" strokeWidth="0.8" />
                <MiniHeart x={0} y={-0.8} s={0.44} fill="#fb3765" stroke="#fff" />
                <circle cx="-8.5" cy="1.5" r="1.45" fill="#f9a8d4" stroke="#92400e" strokeWidth="0.5" />
                <circle cx="8.5" cy="1.5" r="1.45" fill="#f9a8d4" stroke="#92400e" strokeWidth="0.5" />
              </g>
            </g>
            {/* Dangling heart locket bottom-center */}
            <g className="avatar-wiggle">
              <line x1="50" y1="88" x2="50" y2="93.5" stroke="#b45309" strokeWidth="1.3" />
              <MiniHeart x={50} y={96} s={0.78} fill="#ff5c8a" stroke="#fde047" glow />
            </g>
            {/* Side satin bows with pearls */}
            <g className="avatar-pulse-soft">
              <MiniBow x={10} y={55} s={0.72} rot={-68} fill="#fef08a" knot="#fb7185" stroke="#92400e" />
              <MiniBow x={90} y={55} s={0.72} rot={68} fill="#fef08a" knot="#fb7185" stroke="#92400e" />
            </g>
            {/* Lower embroidery flourishes */}
            <path d="M22,82 Q30,92 41,92" fill="none" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M78,82 Q70,92 59,92" fill="none" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
            <MiniRosebud x={20} y={79} s={0.82} petal="#f9a8d4" />
            <MiniRosebud x={80} y={79} s={0.82} petal="#f9a8d4" />
            {/* Sparkling gems */}
            <Sparkle x={18} y={20} s={0.95} fill="#fef9c3" stroke="#ca8a04" className="avatar-twinkle" />
            <Sparkle x={82} y={20} s={0.95} fill="#fef9c3" stroke="#ca8a04" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 3. BORDIR DAISY — 6-Blossom Meadow Wreath, Cross-Stitch, Sprouts & Mini Bee */}
        {frame === 'daisy-stitch' && (
          <g className="avatar-aura-warm">
            {/* Soft linen scalloped hoop */}
            <path
              d={LACE_SCALLOP_14}
              fill="none"
              stroke="#fffaf0"
              strokeWidth="2.4"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            {/* Olive embroidery vine + blanket stitch ring */}
            <circle cx="50" cy="50" r="42" fill="none" stroke="#84b84c" strokeWidth="3.8" />
            <circle
              cx="50"
              cy="50"
              r="38.8"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="2"
              strokeDasharray="4 4.2"
              strokeLinecap="round"
              className="avatar-spin-reverse"
            />
            {/* Cross-stitch buttercup accents around inner hoop */}
            <g className="avatar-orbit-viewbox-rev">
              {getRingAngles(6, 30).map((deg) => {
                const p = polar(50, 50, 44.8, deg);
                return <CrossStitch key={deg} x={p.x} y={p.y} s={2.1} color="#f59e0b" />;
              })}
            </g>
            {/* Orbiting garland of 6 multi-petal daisies & tiny leaf sprouts */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(6, 0).map((deg, idx) => {
                const p = polar(50, 50, 44.5, deg);
                const lp = polar(50, 50, 45.2, deg + 18);
                return (
                  <g key={deg}>
                    <LeafPair x={lp.x} y={lp.y} rot={deg + 100} s={0.58} fill1="#65a30d" fill2="#a3e635" />
                    <g className={idx % 2 === 0 ? 'avatar-pulse-soft' : ''}>
                      <MiniDaisy
                        x={p.x}
                        y={p.y}
                        s={idx % 2 === 0 ? 1.05 : 0.9}
                        petal={idx % 3 === 1 ? '#fff1f5' : '#fffdf7'}
                        center={idx % 2 === 0 ? '#facc15' : '#fb923c'}
                      />
                    </g>
                  </g>
                );
              })}
            </g>
            {/* Tiny floating honeybee top-right */}
            <g className="avatar-float">
              <g transform="translate(81 15) rotate(-18)">
                <ellipse cx="-2.2" cy="-3.4" rx="3" ry="1.9" transform="rotate(-25 -2.2 -3.4)" fill="#e0f2fe" stroke="#64748b" strokeWidth="0.6" />
                <ellipse cx="2.2" cy="-3.4" rx="3" ry="1.9" transform="rotate(25 2.2 -3.4)" fill="#e0f2fe" stroke="#64748b" strokeWidth="0.6" />
                <ellipse cx="0" cy="0" rx="4.4" ry="3" fill="#facc15" stroke="#451a03" strokeWidth="0.95" />
                <line x1="-1.2" y1="-2.7" x2="-1.2" y2="2.7" stroke="#451a03" strokeWidth="1.2" />
                <line x1="1.6" y1="-2.6" x2="1.6" y2="2.6" stroke="#451a03" strokeWidth="1.2" />
                <circle cx="-2.8" cy="-0.4" r="0.55" fill="#451a03" />
              </g>
            </g>
            {/* Extra French-knot cream blossoms & sparkles */}
            <Sparkle x={15} y={18} s={0.85} fill="#fef08a" stroke="#65a30d" className="avatar-twinkle" />
            <Sparkle x={85} y={82} s={0.75} fill="#fff7d6" stroke="#ca8a04" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 4. RENDA STROBERI — Frilly Eyelet Lace Doily, Twin Berries, Blossoms & Coquette Bow */}
        {frame === 'strawberry-lace' && (
          <g className="avatar-aura-pink">
            {/* Frilly ivory scalloped eyelet lace doily */}
            <path
              d={LACE_SCALLOP_16}
              fill="none"
              stroke="#fff5f8"
              strokeWidth="3.2"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            {/* Pink picot eyelet beads on each scallop lobe */}
            <g className="avatar-orbit-viewbox-rev">
              {getRingAngles(16, 11.25).map((deg, i) => {
                const p = polar(50, 50, 48.2, deg);
                return (
                  <circle
                    key={deg}
                    cx={p.x}
                    cy={p.y}
                    r={i % 2 === 0 ? 1.5 : 1.05}
                    fill={i % 2 === 0 ? '#fb7185' : '#fef08a'}
                    stroke="#fff"
                    strokeWidth="0.45"
                  />
                );
              })}
            </g>
            {/* Red gingham / berry-pink double satin stitch ring */}
            <circle cx="50" cy="50" r="41.4" fill="none" stroke="#f43f5e" strokeWidth="3.4" />
            <circle
              cx="50"
              cy="50"
              r="41.4"
              fill="none"
              stroke="#fff5f8"
              strokeWidth="1.6"
              strokeDasharray="3 5"
              className="avatar-spin-slow"
            />
            <circle
              cx="50"
              cy="50"
              r="38.2"
              fill="none"
              stroke="#fda4af"
              strokeWidth="1.9"
              strokeDasharray="5 3"
              className="avatar-spin-reverse"
            />
            {/* Small white strawberry blossoms around rim */}
            <g className="avatar-orbit-viewbox-slow">
              {[25, 115, 205, 295].map((deg) => {
                const p = polar(50, 50, 43.8, deg);
                return (
                  <MiniDaisy key={deg} x={p.x} y={p.y} s={0.72} petal="#fff" center="#fde047" stroke="#f43f5e" />
                );
              })}
            </g>
            {/* Mint leaves accenting corners */}
            <LeafPair x={18} y={76} rot={-125} s={0.85} />
            <LeafPair x={78} y={24} rot={42} s={0.72} />
            {/* Hero twin strawberries */}
            <g className="avatar-float">
              <MiniStrawberry x={78} y={77} s={1.08} rot={-20} />
              <MiniStrawberry x={64} y={88} s={0.68} rot={18} />
            </g>
            {/* Sweet top-left gingham bow with ribbon tails */}
            <g className="avatar-wiggle">
              <MiniBow x={20} y={18} s={1.1} rot={-26} fill="#fda4af" knot="#f43f5e" stroke="#881337" tails />
            </g>
            {/* Little floating berry heart & sugar sparkles */}
            <g className="avatar-pulse-soft">
              <MiniHeart x={86} y={32} s={0.58} rot={14} fill="#fb3765" stroke="#fff" />
            </g>
            <Sparkle x={12} y={56} s={0.7} fill="#fff7d6" stroke="#fb7185" className="avatar-twinkle" />
            <Sparkle x={88} y={56} s={0.62} fill="#ffe4ec" stroke="#e11d48" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 5. BORDIR MATCHA — Botanical Vine Wreath, Chamomile Blossoms, Ferns & Berry Buds */}
        {frame === 'matcha-leaf' && (
          <g className="avatar-aura-warm">
            {/* Soft linen whip-stitch hoop */}
            <circle
              cx="50"
              cy="50"
              r="45.2"
              fill="none"
              stroke="#ecfccb"
              strokeWidth="2.8"
              strokeDasharray="6 3.5"
              strokeLinecap="round"
              className="avatar-spin-slow"
            />
            <circle cx="50" cy="50" r="41.4" fill="none" stroke="#4d7c0f" strokeWidth="3.6" />
            <circle
              cx="50"
              cy="50"
              r="38.2"
              fill="none"
              stroke="#d9f99d"
              strokeWidth="1.7"
              strokeDasharray="2.5 4"
              strokeLinecap="round"
              className="avatar-spin-reverse"
            />
            {/* Full orbiting botanical vine of 6 leaf pairs & French-knot berries */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(6, 15).map((deg, idx) => {
                const lp = polar(50, 50, 44.2, deg);
                const bp = polar(50, 50, 46.5, deg + 30);
                return (
                  <g key={deg}>
                    <LeafPair
                      x={lp.x}
                      y={lp.y}
                      rot={deg + 75}
                      s={idx % 2 === 0 ? 0.92 : 0.78}
                      fill1="#65a30d"
                      fill2="#bef264"
                    />
                    <circle
                      cx={bp.x}
                      cy={bp.y}
                      r={idx % 2 === 0 ? 2.1 : 1.7}
                      fill={idx % 2 === 0 ? '#fde047' : '#fda4af'}
                      stroke="#365314"
                      strokeWidth="0.6"
                    />
                  </g>
                );
              })}
            </g>
            {/* Swaying hero fern & leaf cluster top-right */}
            <g className="avatar-wiggle">
              <LeafPair x={77} y={16} rot={30} s={1.18} fill1="#84cc16" fill2="#d9f99d" />
              <MiniRosebud x={70} y={10} s={0.78} petal="#fef08a" inner="#f59e0b" />
            </g>
            {/* Blooming chamomile bouquet bottom-left */}
            <g className="avatar-pulse-soft">
              <MiniDaisy x={18} y={78} s={1.08} petal="#fefce8" center="#f59e0b" stroke="#4d7c0f" />
              <MiniDaisy x={30} y={88} s={0.68} petal="#fff" center="#facc15" stroke="#65a30d" />
            </g>
            {/* Cute mini green frog-face button top-left */}
            <g className="avatar-float">
              <g transform="translate(18 18) rotate(-14)">
                <circle cx="-4" cy="-3.5" r="2.7" fill="#84cc16" stroke="#365314" strokeWidth="1" />
                <circle cx="4" cy="-3.5" r="2.7" fill="#84cc16" stroke="#365314" strokeWidth="1" />
                <ellipse cx="0" cy="0.5" rx="6.8" ry="5" fill="#a3e635" stroke="#365314" strokeWidth="1.05" />
                <circle cx="-4" cy="-3.5" r="1.05" fill="#1a2e05" />
                <circle cx="4" cy="-3.5" r="1.05" fill="#1a2e05" />
                <circle cx="-3.8" cy="1.6" r="1.3" fill="#fda4af" opacity="0.85" />
                <circle cx="3.8" cy="1.6" r="1.3" fill="#fda4af" opacity="0.85" />
                <path d="M-2,1.6 Q0,3.2 2,1.6" fill="none" stroke="#365314" strokeWidth="0.9" strokeLinecap="round" />
              </g>
            </g>
            {/* Soft botanical sparkles */}
            <Sparkle x={87} y={50} s={0.72} fill="#fef9c3" stroke="#4d7c0f" className="avatar-twinkle" />
            <Sparkle x={81} y={82} s={0.82} fill="#ecfccb" stroke="#65a30d" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 6. PITA COQUETTE — Triple Satin Bows, Pearl Chantilly Lace, Rosebuds & Heart Drop */}
        {frame === 'ribbon-coquette' && (
          <g className="avatar-aura-pink">
            {/* Tiered Chantilly ruffle lace border */}
            <path
              d={LACE_SCALLOP_16}
              fill="none"
              stroke="#fff1f5"
              strokeWidth="3"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            {/* Continuous pearl bead wreath */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(16).map((deg, i) => {
                const p = polar(50, 50, 47.4, deg);
                return (
                  <circle
                    key={deg}
                    cx={p.x}
                    cy={p.y}
                    r={i % 2 === 0 ? 1.9 : 1.35}
                    fill="#fffafb"
                    stroke="#ec4899"
                    strokeWidth="0.6"
                  />
                );
              })}
            </g>
            {/* Velvet pink double embroidery rings */}
            <circle cx="50" cy="50" r="41.4" fill="none" stroke="#ec4899" strokeWidth="3.6" />
            <circle
              cx="50"
              cy="50"
              r="38.2"
              fill="none"
              stroke="#ffe4ec"
              strokeWidth="1.9"
              strokeDasharray="3 4"
              strokeLinecap="round"
              className="avatar-spin-reverse"
            />
            {/* Grand layered coquette bow perched at top */}
            <g className="avatar-float">
              <MiniBow x={50} y={8} s={1.48} rot={0} fill="#fda4af" knot="#ec4899" stroke="#9d174d" tails />
              <circle cx="50" cy="8.5" r="2.1" fill="#fff5f8" stroke="#9d174d" strokeWidth="0.6" />
            </g>
            {/* Twin side mini bows */}
            <g className="avatar-wiggle">
              <MiniBow x={7.5} y={48} s={0.78} rot={-86} fill="#fbcfe8" knot="#db2777" stroke="#9d174d" />
            </g>
            <g className="avatar-wiggle">
              <MiniBow x={92.5} y={48} s={0.78} rot={86} fill="#fbcfe8" knot="#db2777" stroke="#9d174d" />
            </g>
            {/* Rosebud clusters lower corners */}
            <g className="avatar-pulse-soft">
              <MiniRosebud x={21} y={80} s={0.95} petal="#fb7185" />
              <MiniRosebud x={79} y={80} s={0.95} petal="#fb7185" />
            </g>
            {/* Dangling pearl + heart cameo charm at bottom */}
            <g className="avatar-float">
              <circle cx="50" cy="88.5" r="2" fill="#fff5f8" stroke="#db2777" strokeWidth="0.7" />
              <MiniHeart x={50} y={96} s={0.8} fill="#ff5c8a" stroke="#fff" glow />
            </g>
            {/* Delicate sparkles */}
            <Sparkle x={18} y={20} s={0.85} fill="#fff" stroke="#ec4899" className="avatar-twinkle" />
            <Sparkle x={82} y={20} s={0.85} fill="#fff" stroke="#ec4899" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 7. AWAN BINTANG — Fluffy Cloud Border, Crescent Moon, Pastel Stars & Rainbow Beads */}
        {frame === 'cloud-star' && (
          <g className="avatar-aura-sky">
            {/* Fluffy scalloped cloud pillow outer halo */}
            <path
              d={CLOUD_SCALLOP_12}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="4.2"
              strokeLinejoin="round"
              className="avatar-orbit-viewbox-rev"
            />
            <circle cx="50" cy="50" r="41.4" fill="none" stroke="#38bdf8" strokeWidth="3.2" />
            <circle
              cx="50"
              cy="50"
              r="38.2"
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.6"
              strokeDasharray="2.5 5.2"
              strokeLinecap="round"
              className="avatar-spin-slow"
            />
            {/* Orbiting pastel rainbow stardust beads */}
            <g className="avatar-orbit-viewbox-slow">
              {getRingAngles(12, 15).map((deg, i) => {
                const p = polar(50, 50, 47.4, deg);
                const colors = ['#fde047', '#fbcfe8', '#bae6fd', '#ddd6fe'];
                return (
                  <circle
                    key={deg}
                    cx={p.x}
                    cy={p.y}
                    r={i % 2 === 0 ? 1.9 : 1.35}
                    fill={colors[i % colors.length]}
                    stroke="#0284c7"
                    strokeWidth="0.55"
                  />
                );
              })}
            </g>
            {/* Glowing crescent moon charm top-left */}
            <g className="avatar-float">
              <g transform="translate(17 17) rotate(-25)">
                <path
                  d="M2,-9 C-6,-8 -9,1 -3,7.5 C1,11.5 8,10.5 10,6 C4,7.5 -2,3.5 -2,-2.5 C-2,-5.5 0,-7.8 2,-9 Z"
                  fill="#fde047"
                  stroke="#ca8a04"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
                <circle cx="3.2" cy="-2" r="0.9" fill="#fef9c3" />
              </g>
            </g>
            {/* Puffy mini cloud with smiling cheeks bottom-right */}
            <g className="avatar-pulse-soft">
              <g transform="translate(79 80)">
                <path
                  d="M-10,3.5 C-12,3.5 -13,-1 -9.5,-2 C-9,-6 -3.5,-7.5 -1,-4.5 C2,-7 7.5,-5.5 8,-1.5 C11.5,-1 11.5,3.5 8.5,3.5 Z"
                  fill="#f0f9ff"
                  stroke="#0284c7"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                <circle cx="-3" cy="0.2" r="0.7" fill="#0c4a6e" />
                <circle cx="2" cy="0.2" r="0.7" fill="#0c4a6e" />
                <circle cx="-4.8" cy="1.2" r="0.9" fill="#fbcfe8" />
                <circle cx="3.8" cy="1.2" r="0.9" fill="#fbcfe8" />
              </g>
            </g>
            {/* Sparkling star cluster */}
            <Sparkle x={81} y={17} s={1.25} fill="#fde047" stroke="#ca8a04" className="avatar-twinkle" />
            <Sparkle x={91} y={32} s={0.68} fill="#fbcfe8" stroke="#db2777" className="avatar-twinkle-delay" />
            <Sparkle x={15} y={76} s={0.95} fill="#fef08a" stroke="#ca8a04" className="avatar-twinkle-delay" />
            <Sparkle x={49} y={5} s={0.82} fill="#fff" stroke="#0284c7" className="avatar-twinkle" />
            <MiniHeart x={26} y={88} s={0.56} rot={-14} fill="#fbcfe8" stroke="#0284c7" />
          </g>
        )}

        {/* 8. KUPING BERUANG — Fluffy Stitched Teddy Ears, Mini Bow, Paw Prints, Heart Biscuit & Button */}
        {frame === 'bear-ears' && (
          <g className="avatar-aura-warm">
            {/* Wiggling fluffy teddy ears with stitch rings */}
            <g className="avatar-wiggle">
              <circle cx="23" cy="18" r="12.5" fill="#c68b59" stroke="#6c4324" strokeWidth="2.4" />
              <circle cx="23" cy="18" r="9.6" fill="none" stroke="#fff4df" strokeWidth="1" strokeDasharray="2.5 2.5" />
              <circle cx="23" cy="18" r="6" fill="#f3d5b5" />
              <circle cx="77" cy="18" r="12.5" fill="#c68b59" stroke="#6c4324" strokeWidth="2.4" />
              <circle cx="77" cy="18" r="9.6" fill="none" stroke="#fff4df" strokeWidth="1" strokeDasharray="2.5 2.5" />
              <circle cx="77" cy="18" r="6" fill="#f3d5b5" />
              {/* Cute tiny bow tucked onto left ear */}
              <MiniBow x={15} y={24} s={0.78} rot={-32} fill="#fda4af" knot="#e11d48" stroke="#881337" />
            </g>
            {/* Cozy scalloped biscuit-lace backing */}
            <path d={BEAR_LACE_16} fill="none" stroke="#fff4df" strokeWidth="2.4" strokeLinejoin="round" />
            {/* Cocoa & honey blanket-stitch embroidery ring */}
            <circle cx="50" cy="52" r="40" fill="none" stroke="#c68b59" strokeWidth="4.2" />
            <circle
              cx="50"
              cy="52"
              r="43"
              fill="none"
              stroke="#fff4df"
              strokeWidth="2"
              strokeDasharray="4.5 4"
              strokeLinecap="round"
              className="avatar-spin-slow"
            />
            <circle
              cx="50"
              cy="52"
              r="37.2"
              fill="none"
              stroke="#7c4a21"
              strokeWidth="1.2"
              strokeDasharray="2 3.5"
              className="avatar-spin-reverse"
            />
            {/* Embroidered wooden button charm on left rim */}
            <g className="avatar-pulse-soft">
              <g transform="translate(8.5 55)">
                <circle cx="0" cy="0" r="4.8" fill="#fef3c7" stroke="#92400e" strokeWidth="1.1" />
                <circle cx="0" cy="0" r="3.4" fill="none" stroke="#d97706" strokeWidth="0.6" />
                <circle cx="-1.3" cy="-1.2" r="0.65" fill="#78350f" />
                <circle cx="1.3" cy="-1.2" r="0.65" fill="#78350f" />
                <circle cx="-1.3" cy="1.2" r="0.65" fill="#78350f" />
                <circle cx="1.3" cy="1.2" r="0.65" fill="#78350f" />
                <line x1="-1.3" y1="-1.2" x2="1.3" y2="1.2" stroke="#b45309" strokeWidth="0.65" />
                <line x1="1.3" y1="-1.2" x2="-1.3" y2="1.2" stroke="#b45309" strokeWidth="0.65" />
              </g>
            </g>
            {/* Cute teddy paw prints lower corners */}
            <g transform="translate(20 82) rotate(-25)">
              <ellipse cx="0" cy="2" rx="4" ry="3.2" fill="#f3d5b5" stroke="#6c4324" strokeWidth="1" />
              <circle cx="-3.8" cy="-2.2" r="1.5" fill="#f3d5b5" stroke="#6c4324" strokeWidth="0.85" />
              <circle cx="0" cy="-3.6" r="1.5" fill="#f3d5b5" stroke="#6c4324" strokeWidth="0.85" />
              <circle cx="3.8" cy="-2.2" r="1.5" fill="#f3d5b5" stroke="#6c4324" strokeWidth="0.85" />
            </g>
            {/* Mini honey heart cookie bottom-right */}
            <g className="avatar-float">
              <MiniHeart x={80} y={81} s={0.95} rot={18} fill="#fde68a" stroke="#92400e" glow />
            </g>
            {/* Cross-stitch stars & dots */}
            <CrossStitch x={91} y={50} s={2.1} color="#f59e0b" />
            <Sparkle x={50} y={8} s={0.78} fill="#fef08a" stroke="#92400e" className="avatar-twinkle" />
            <Sparkle x={9} y={36} s={0.56} fill="#fff7d6" stroke="#b45309" className="avatar-twinkle-delay" />
          </g>
        )}

        {/* 9. KUPING KELINCI — Fluffy Bunny Ears, Rose Bow, Mini Carrot, Cotton Tail & Daisies */}
        {frame === 'bunny-ears' && (
          <g className="avatar-aura-pink">
            {/* Wiggling stitched bunny ears with blush inner lining */}
            <g className="avatar-wiggle">
              <ellipse cx="31" cy="8" rx="9.5" ry="18.5" transform="rotate(-15 31 8)" fill="#fffaf0" stroke="#9e8784" strokeWidth="2.3" />
              <ellipse cx="31" cy="9" rx="5.2" ry="12" transform="rotate(-15 31 9)" fill="#fbcfe8" />
              <ellipse cx="31" cy="9" rx="7.6" ry="15.2" transform="rotate(-15 31 9)" fill="none" stroke="#f9a8d4" strokeWidth="0.85" strokeDasharray="2 2.2" />
              <ellipse cx="69" cy="8" rx="9.5" ry="18.5" transform="rotate(15 69 8)" fill="#fffaf0" stroke="#9e8784" strokeWidth="2.3" />
              <ellipse cx="69" cy="9" rx="5.2" ry="12" transform="rotate(15 69 9)" fill="#fbcfe8" />
              <ellipse cx="69" cy="9" rx="7.6" ry="15.2" transform="rotate(15 69 9)" fill="none" stroke="#f9a8d4" strokeWidth="0.85" strokeDasharray="2 2.2" />
              {/* Sweet rosebud bow pinned at base of right ear */}
              <MiniBow x={62} y={16} s={0.86} rot={20} fill="#fda4af" knot="#ec4899" stroke="#9d174d" />
            </g>
            {/* Pastel cream-pink scalloped lace edge */}
            <path d={BEAR_LACE_16} fill="none" stroke="#fff5f8" strokeWidth="2.8" strokeLinejoin="round" />
            {/* Rose-cream embroidery stitch rings */}
            <circle cx="50" cy="52" r="40" fill="none" stroke="#fffaf0" strokeWidth="4.2" />
            <circle
              cx="50"
              cy="52"
              r="43.2"
              fill="none"
              stroke="#f472b6"
              strokeWidth="2.2"
              strokeDasharray="4.5 4"
              strokeLinecap="round"
              className="avatar-spin-slow"
            />
            <circle
              cx="50"
              cy="52"
              r="37.2"
              fill="none"
              stroke="#fbcfe8"
              strokeWidth="1.5"
              strokeDasharray="2 3.5"
              className="avatar-spin-reverse"
            />
            {/* Tiny pastel daisy left rim */}
            <g className="avatar-pulse-soft">
              <MiniDaisy x={9.5} y={53} s={0.85} petal="#fff" center="#fde047" stroke="#ec4899" />
            </g>
            {/* Fluffy cotton-tail puff bottom-left */}
            <g className="avatar-float">
              <g transform="translate(19 81)">
                <circle cx="-3" cy="1" r="3.8" fill="#fffaf0" stroke="#9e8784" strokeWidth="1" />
                <circle cx="3" cy="1" r="3.6" fill="#fffaf0" stroke="#9e8784" strokeWidth="1" />
                <circle cx="0" cy="-2" r="4.2" fill="#fffaf0" stroke="#9e8784" strokeWidth="1" />
                <circle cx="-2.5" cy="1.2" r="2.8" fill="#fffaf0" />
                <circle cx="2.5" cy="1.2" r="2.8" fill="#fffaf0" />
                <circle cx="0" cy="-1.6" r="3.2" fill="#fffaf0" />
              </g>
            </g>
            {/* Cute embroidered mini carrot charm bottom-right */}
            <g className="avatar-wiggle">
              <g transform="translate(80 80) rotate(-32)">
                <path d="M-2.2,-6.5 L0,-11.5 L2.2,-6.5" fill="none" stroke="#4ade80" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M-4.2,-5.2 C-4.2,-8.2 4.2,-8.2 4.2,-5.2 L0,8.2 Z" fill="#fb923c" stroke="#9a3412" strokeWidth="1.05" strokeLinejoin="round" />
                <line x1="-2.2" y1="-2.2" x2="1.2" y2="-2.2" stroke="#ffedd5" strokeWidth="0.9" strokeLinecap="round" />
                <line x1="-1.2" y1="1.8" x2="1.4" y2="1.8" stroke="#ffedd5" strokeWidth="0.85" strokeLinecap="round" />
              </g>
            </g>
            {/* Tiny hearts & pastel sparkles */}
            <MiniHeart x={90} y={48} s={0.56} rot={16} fill="#f472b6" stroke="#fff" />
            <Sparkle x={12} y={32} s={0.75} fill="#fff7d6" stroke="#ec4899" className="avatar-twinkle" />
            <Sparkle x={87} y={30} s={0.68} fill="#ffe4ec" stroke="#db2777" className="avatar-twinkle-delay" />
          </g>
        )}
      </svg>

      {/* Inner Avatar Photo / Initial */}
      <div
        className={`relative z-0 rounded-full overflow-hidden flex items-center justify-center bg-[#7aa442] text-white font-display-serif font-bold shadow-inner ${dim.img} ${
          frame === 'none' ? 'border-2 border-white/60' : 'border border-white/40'
        } ${frame === 'bear-ears' || frame === 'bunny-ears' ? 'mt-0.5' : ''}`}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={label}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className={dim.text}>{initial}</span>
        )}
      </div>
    </div>
  );
}

interface CustomNameFrameProps {
  name: string;
  style: BuyerProfileStyle;
  compact?: boolean;
  className?: string;
}

export function CustomNameFrame({
  name,
  style,
  compact = false,
  className = '',
}: CustomNameFrameProps) {
  const palette = NAME_PALETTES[style.namePalette] || NAME_PALETTES.cream;
  const isPlain = style.namePreset === 'plain' && !style.nameIcon;

  if (isPlain && !compact) {
    return (
      <span
        className={`inline-flex items-center font-bold text-white truncate max-w-full ${className}`}
      >
        {name}
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex items-center gap-1.5 rounded-full max-w-full shadow-sm ${
        compact ? 'px-2.5 py-0.5 text-xs font-bold' : 'px-3.5 py-1 text-sm sm:text-base font-extrabold'
      } ${className}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
        borderStyle: style.nameBorderStyle,
        borderWidth: style.nameBorderStyle === 'double' ? '3.5px' : '2px',
        boxShadow: `0 2px 8px rgba(0,0,0,0.16), inset 0 0 0 1px ${palette.innerRing}`,
      }}
    >
      {style.nameIcon && (
        <span className={compact ? 'text-[11px] shrink-0' : 'text-sm shrink-0'} aria-hidden="true">
          {style.nameIcon}
        </span>
      )}
      <span className="truncate">{name}</span>
    </span>
  );
}
