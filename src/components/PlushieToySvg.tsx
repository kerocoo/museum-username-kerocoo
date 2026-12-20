import React from 'react';
import { type ClawToyKind } from '../types';

interface PlushieToySvgProps {
  kind: ClawToyKind;
  variant?: number;
  className?: string;
}

const BEAR_PALETTES = [
  { body: '#d8a57a', belly: '#f6e1cc', ear: '#b87f52', bow: '#f472b6' },
  { body: '#b78968', belly: '#edd5c0', ear: '#8f6243', bow: '#fbbf24' },
];

const BUNNY_PALETTES = [
  { body: '#fff6ee', inner: '#fbcfe8', accent: '#f9a8d4' },
  { body: '#e6f5dc', inner: '#d9f99d', accent: '#86efac' },
];

const CAPSULE_PALETTES = [
  { top: '#a7f3d0', bottom: '#ffffff', band: '#34d399' },
  { top: '#fde68a', bottom: '#fffbeb', band: '#f59e0b' },
];

const HEART_PALETTES = [
  { body: '#fb7185', shine: '#fecdd3', ribbon: '#fff1f2' },
  { body: '#f472b6', shine: '#fbcfe8', ribbon: '#fdf2f8' },
];

const STAR_PALETTES = [
  { body: '#fde047', cheek: '#fca5a5', outline: '#ca8a04' },
  { body: '#fef08a', cheek: '#f9a8d4', outline: '#eab308' },
];

export function PlushieToySvg({
  kind,
  variant = 0,
  className = 'w-14 h-14',
}: PlushieToySvgProps) {
  if (kind === 'bear') {
    const p = BEAR_PALETTES[variant % BEAR_PALETTES.length];
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="22" ry="6" fill="rgba(0,0,0,0.14)" />
        {/* Ears */}
        <circle cx="23" cy="20" r="10" fill={p.body} stroke="#5c3d28" strokeWidth="2.2" />
        <circle cx="23" cy="20" r="5" fill={p.ear} />
        <circle cx="57" cy="20" r="10" fill={p.body} stroke="#5c3d28" strokeWidth="2.2" />
        <circle cx="57" cy="20" r="5" fill={p.ear} />
        {/* Body */}
        <ellipse cx="40" cy="54" rx="19" ry="16" fill={p.body} stroke="#5c3d28" strokeWidth="2.2" />
        <ellipse cx="40" cy="55" rx="11" ry="10" fill={p.belly} />
        {/* Paws */}
        <circle cx="22" cy="52" r="6" fill={p.body} stroke="#5c3d28" strokeWidth="2" />
        <circle cx="58" cy="52" r="6" fill={p.body} stroke="#5c3d28" strokeWidth="2" />
        {/* Head */}
        <ellipse cx="40" cy="34" rx="21" ry="17" fill={p.body} stroke="#5c3d28" strokeWidth="2.2" />
        {/* Snout */}
        <ellipse cx="40" cy="39" rx="8.5" ry="6.2" fill={p.belly} />
        <ellipse cx="40" cy="36.8" rx="3" ry="2.2" fill="#4a2e1b" />
        <path d="M36 41 Q40 44.5 44 41" fill="none" stroke="#4a2e1b" strokeWidth="1.8" strokeLinecap="round" />
        {/* Eyes & Cheeks */}
        <circle cx="31.5" cy="31.5" r="2.7" fill="#2d1d12" />
        <circle cx="30.8" cy="30.6" r="1" fill="#fff" />
        <circle cx="48.5" cy="31.5" r="2.7" fill="#2d1d12" />
        <circle cx="47.8" cy="30.6" r="1" fill="#fff" />
        <ellipse cx="26" cy="37" rx="3.4" ry="2" fill="#f9a8d4" opacity="0.65" />
        <ellipse cx="54" cy="37" rx="3.4" ry="2" fill="#f9a8d4" opacity="0.65" />
        {/* Little bow */}
        <path d="M33 48 L40 51 L33 54 Z" fill={p.bow} stroke="#5c3d28" strokeWidth="1.2" />
        <path d="M47 48 L40 51 L47 54 Z" fill={p.bow} stroke="#5c3d28" strokeWidth="1.2" />
        <circle cx="40" cy="51" r="2.2" fill="#fff" stroke="#5c3d28" strokeWidth="1" />
      </svg>
    );
  }

  if (kind === 'heart') {
    const p = HEART_PALETTES[variant % HEART_PALETTES.length];
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="20" ry="5.5" fill="rgba(0,0,0,0.14)" />
        <path
          d="M40 65 C18 52 12 36 16 24 C20 13 33 13 40 24 C47 13 60 13 64 24 C68 36 62 52 40 65 Z"
          fill={p.body}
          stroke="#7f1d45"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <ellipse cx="27" cy="24" rx="5" ry="3" transform="rotate(-28 27 24)" fill={p.shine} opacity="0.85" />
        {/* Cute ribbon across corner */}
        <path d="M22 46 Q40 42 58 46" fill="none" stroke={p.ribbon} strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
        {/* Face */}
        <circle cx="32" cy="36" r="2.6" fill="#4a1026" />
        <circle cx="31.2" cy="35.1" r="1" fill="#fff" />
        <circle cx="48" cy="36" r="2.6" fill="#4a1026" />
        <circle cx="47.2" cy="35.1" r="1" fill="#fff" />
        <path d="M36.5 40 Q40 43.2 43.5 40" fill="none" stroke="#4a1026" strokeWidth="1.9" strokeLinecap="round" />
        <ellipse cx="26" cy="40" rx="3.2" ry="1.8" fill="#ffe4e6" opacity="0.8" />
        <ellipse cx="54" cy="40" rx="3.2" ry="1.8" fill="#ffe4e6" opacity="0.8" />
      </svg>
    );
  }

  if (kind === 'bunny') {
    const p = BUNNY_PALETTES[variant % BUNNY_PALETTES.length];
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="20" ry="5.5" fill="rgba(0,0,0,0.14)" />
        {/* Long ears */}
        <ellipse cx="29" cy="18" rx="7" ry="15" transform="rotate(-10 29 18)" fill={p.body} stroke="#574a47" strokeWidth="2.1" />
        <ellipse cx="29" cy="18" rx="3.6" ry="10" transform="rotate(-10 29 18)" fill={p.inner} />
        <ellipse cx="51" cy="18" rx="7" ry="15" transform="rotate(10 51 18)" fill={p.body} stroke="#574a47" strokeWidth="2.1" />
        <ellipse cx="51" cy="18" rx="3.6" ry="10" transform="rotate(10 51 18)" fill={p.inner} />
        {/* Body */}
        <ellipse cx="40" cy="56" rx="16" ry="14" fill={p.body} stroke="#574a47" strokeWidth="2.1" />
        {/* Head */}
        <ellipse cx="40" cy="39" rx="20" ry="15.5" fill={p.body} stroke="#574a47" strokeWidth="2.1" />
        <circle cx="32" cy="37" r="2.6" fill="#2c2524" />
        <circle cx="31.3" cy="36.2" r="1" fill="#fff" />
        <circle cx="48" cy="37" r="2.6" fill="#2c2524" />
        <circle cx="47.3" cy="36.2" r="1" fill="#fff" />
        <circle cx="40" cy="40.5" r="2" fill={p.accent} />
        <path d="M36.5 43.2 Q40 46 43.5 43.2" fill="none" stroke="#574a47" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="26" cy="42" rx="3.5" ry="2" fill="#f9a8d4" opacity="0.6" />
        <ellipse cx="54" cy="42" rx="3.5" ry="2" fill="#f9a8d4" opacity="0.6" />
      </svg>
    );
  }

  if (kind === 'cat') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="20" ry="5.5" fill="rgba(0,0,0,0.14)" />
        {/* Pointy cat ears */}
        <path d="M21 31 L23 13 L35 23 Z" fill="#fed7aa" stroke="#7c3e26" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M24 27 L25 18 L31 23 Z" fill="#fda4af" />
        <path d="M59 31 L57 13 L45 23 Z" fill="#fed7aa" stroke="#7c3e26" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M56 27 L55 18 L49 23 Z" fill="#fda4af" />
        {/* Body */}
        <ellipse cx="40" cy="56" rx="17" ry="13.5" fill="#fed7aa" stroke="#7c3e26" strokeWidth="2.1" />
        <ellipse cx="40" cy="57" rx="9" ry="8" fill="#fff7ed" />
        {/* Head */}
        <ellipse cx="40" cy="36" rx="21" ry="16" fill="#fed7aa" stroke="#7c3e26" strokeWidth="2.1" />
        {/* Whiskers */}
        <path d="M18 38 L24 39 M18 42 L24 41.5 M62 38 L56 39 M62 42 L56 41.5" stroke="#7c3e26" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="31.5" cy="34.5" r="2.7" fill="#3a1f16" />
        <circle cx="30.8" cy="33.7" r="1" fill="#fff" />
        <circle cx="48.5" cy="34.5" r="2.7" fill="#3a1f16" />
        <circle cx="47.8" cy="33.7" r="1" fill="#fff" />
        <path d="M37 39 Q38.5 41.5 40 39 Q41.5 41.5 43 39" fill="none" stroke="#7c3e26" strokeWidth="1.7" strokeLinecap="round" />
        <ellipse cx="26" cy="40" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.5" />
        <ellipse cx="54" cy="40" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.5" />
      </svg>
    );
  }

  if (kind === 'frog') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="21" ry="5.5" fill="rgba(0,0,0,0.14)" />
        {/* Top eyes */}
        <circle cx="27" cy="24" r="9.5" fill="#90c857" stroke="#2c4a12" strokeWidth="2.2" />
        <circle cx="53" cy="24" r="9.5" fill="#90c857" stroke="#2c4a12" strokeWidth="2.2" />
        <circle cx="27" cy="23.5" r="4.8" fill="#fff" />
        <circle cx="53" cy="23.5" r="4.8" fill="#fff" />
        <circle cx="27.5" cy="23.5" r="2.8" fill="#1e2f0c" />
        <circle cx="53.5" cy="23.5" r="2.8" fill="#1e2f0c" />
        <circle cx="26.5" cy="22.3" r="1" fill="#fff" />
        <circle cx="52.5" cy="22.3" r="1" fill="#fff" />
        {/* Round body/head (kerocoo mascot vibe!) */}
        <ellipse cx="40" cy="45" rx="23" ry="20" fill="#90c857" stroke="#2c4a12" strokeWidth="2.2" />
        <ellipse cx="40" cy="52" rx="15" ry="11" fill="#f0fcdc" />
        <path d="M31 41 Q40 46 49 41" fill="none" stroke="#2c4a12" strokeWidth="2.1" strokeLinecap="round" />
        <ellipse cx="23" cy="41" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.65" />
        <ellipse cx="57" cy="41" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.65" />
      </svg>
    );
  }

  if (kind === 'gift') {
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="22" ry="5.5" fill="rgba(0,0,0,0.14)" />
        {/* Bow loops */}
        <ellipse cx="31" cy="21" rx="9" ry="6" transform="rotate(-22 31 21)" fill="#fb7185" stroke="#881337" strokeWidth="2" />
        <ellipse cx="49" cy="21" rx="9" ry="6" transform="rotate(22 49 21)" fill="#fb7185" stroke="#881337" strokeWidth="2" />
        {/* Box */}
        <rect x="18" y="34" width="44" height="33" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2.2" />
        {/* Lid */}
        <rect x="14" y="25" width="52" height="12" rx="5" fill="#fde68a" stroke="#92400e" strokeWidth="2.2" />
        {/* Vertical ribbon */}
        <rect x="35" y="25" width="10" height="42" fill="#fb7185" stroke="#881337" strokeWidth="1.8" />
        <circle cx="40" cy="24" r="4.2" fill="#f43f5e" stroke="#881337" strokeWidth="1.8" />
        {/* Cute eyes on box */}
        <circle cx="27" cy="50" r="2.2" fill="#5c2d0f" />
        <circle cx="53" cy="50" r="2.2" fill="#5c2d0f" />
      </svg>
    );
  }

  if (kind === 'star') {
    const p = STAR_PALETTES[variant % STAR_PALETTES.length];
    return (
      <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
        <ellipse cx="40" cy="71" rx="18" ry="5" fill="rgba(0,0,0,0.14)" />
        <path
          d="M40 12 L48.5 30.5 L68.5 32.5 L53.5 46 L57.8 66 L40 55.8 L22.2 66 L26.5 46 L11.5 32.5 L31.5 30.5 Z"
          fill={p.body}
          stroke={p.outline}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="33" cy="40" r="2.5" fill="#422006" />
        <circle cx="32.3" cy="39.2" r="0.9" fill="#fff" />
        <circle cx="47" cy="40" r="2.5" fill="#422006" />
        <circle cx="46.3" cy="39.2" r="0.9" fill="#fff" />
        <path d="M37 44.5 Q40 47.2 43 44.5" fill="none" stroke="#422006" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="28" cy="44" rx="3" ry="1.7" fill={p.cheek} opacity="0.7" />
        <ellipse cx="52" cy="44" rx="3" ry="1.7" fill={p.cheek} opacity="0.7" />
      </svg>
    );
  }

  // capsule (mystery gacha egg)
  const p = CAPSULE_PALETTES[variant % CAPSULE_PALETTES.length];
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <ellipse cx="40" cy="70" rx="19" ry="5.5" fill="rgba(0,0,0,0.14)" />
      <circle cx="40" cy="42" r="23" fill={p.bottom} stroke="#334155" strokeWidth="2.2" />
      <path d="M17 42 A23 23 0 0 1 63 42 Z" fill={p.top} stroke="#334155" strokeWidth="2.2" />
      <rect x="16" y="39" width="48" height="6" rx="3" fill={p.band} stroke="#334155" strokeWidth="1.8" />
      <circle cx="40" cy="42" r="6" fill="#fff" stroke="#334155" strokeWidth="2" />
      <circle cx="40" cy="42" r="2.5" fill={p.band} />
      <ellipse cx="30" cy="29" rx="5" ry="2.8" transform="rotate(-24 30 29)" fill="#fff" opacity="0.75" />
    </svg>
  );
}
