import React from 'react';

export type CatPlushVariant =
  | 'box-white'
  | 'black-bow'
  | 'sleeping-tabby'
  | 'siamese-cushion'
  | 'ginger-fish'
  | 'calico-look'
  | 'grey-chubby';

interface CuteCatPlushProps {
  variant: CatPlushVariant;
  className?: string;
}

export function CuteCatPlush({
  variant,
  className = 'w-20 h-20',
}: CuteCatPlushProps) {
  if (variant === 'box-white') {
    return (
      <svg viewBox="0 0 110 105" className={className} aria-hidden="true">
        {/* Back box flap */}
        <polygon points="18,46 92,40 94,54 16,60" fill="#b38452" stroke="#4f351e" strokeWidth="2.8" strokeLinejoin="round" />
        {/* White kitty peeking out */}
        <path d="M30,45 L33,24 L48,34 Q55,32 62,34 L77,24 L80,45 Q84,56 76,63 L34,63 Q26,56 30,45 Z" fill="#ffffff" stroke="#8aa0b8" strokeWidth="2.8" strokeLinejoin="round" />
        {/* Inner ears */}
        <path d="M35,38 L36,28 L44,34 Z" fill="#ffd6e0" />
        <path d="M75,38 L74,28 L66,34 Z" fill="#ffd6e0" />
        {/* Blue eyes & cheeks */}
        <circle cx="45" cy="45" r="3" fill="#4e8fff" />
        <circle cx="44" cy="44" r="1.1" fill="#fff" />
        <circle cx="65" cy="45" r="3" fill="#4e8fff" />
        <circle cx="64" cy="44" r="1.1" fill="#fff" />
        <ellipse cx="38" cy="49" rx="4.2" ry="2.4" fill="#ffb6c8" opacity="0.75" />
        <ellipse cx="72" cy="49" rx="4.2" ry="2.4" fill="#ffb6c8" opacity="0.75" />
        {/* Cute 'w' smile */}
        <path d="M51,48.5 Q53,51 55,48.5 Q57,51 59,48.5" fill="none" stroke="#ff7aa2" strokeWidth="2" strokeLinecap="round" />
        {/* Kitty paws on box edge */}
        <ellipse cx="32" cy="54" rx="7" ry="5.5" fill="#fff" stroke="#8aa0b8" strokeWidth="2.4" />
        <ellipse cx="78" cy="51" rx="7" ry="5.5" fill="#fff" stroke="#8aa0b8" strokeWidth="2.4" />
        {/* Cardboard box front & side */}
        <polygon points="16,58 76,52 92,82 32,96" fill="#9c6e40" stroke="#4f351e" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="16,58 76,52 72,94 22,94" fill="#c8965d" stroke="#4f351e" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="76,52 94,54 88,88 72,94" fill="#a87946" stroke="#4f351e" strokeWidth="2.8" strokeLinejoin="round" />
        {/* Open flaps */}
        <polygon points="16,58 2,68 20,76 30,62" fill="#d9ab73" stroke="#4f351e" strokeWidth="2.6" strokeLinejoin="round" />
        <polygon points="76,52 104,58 92,70 72,62" fill="#d9ab73" stroke="#4f351e" strokeWidth="2.6" strokeLinejoin="round" />
        {/* Caution yellow triangle sticker */}
        <polygon points="48,66 39,83 57,83" fill="#fde047" stroke="#4f351e" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="48" y1="71" x2="48" y2="77" stroke="#4f351e" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="48" cy="80.2" r="1.2" fill="#4f351e" />
        {/* Cardboard sketch lines */}
        <line x1="25" y1="76" x2="31" y2="72" stroke="#7d532a" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="63" y1="68" x2="68" y2="65" stroke="#7d532a" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'black-bow') {
    return (
      <svg viewBox="0 0 110 105" className={className} aria-hidden="true">
        {/* Curled tail */}
        <path d="M27,54 Q8,36 16,20 Q21,14 26,20 Q24,34 33,47" fill="#232329" stroke="#111116" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Big red ribbon bow on tail */}
        <path d="M21,54 L5,45 L9,62 Z" fill="#e11d48" stroke="#6b0f26" strokeWidth="2" strokeLinejoin="round" />
        <path d="M23,54 L36,46 L34,63 Z" fill="#fb3765" stroke="#6b0f26" strokeWidth="2" strokeLinejoin="round" />
        <path d="M18,56 L10,77 L20,70 L23,78 Z" fill="#e11d48" stroke="#6b0f26" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M24,56 L30,77 L22,70 Z" fill="#f43f5e" stroke="#6b0f26" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="22" cy="55" r="4.5" fill="#ff5c8a" stroke="#6b0f26" strokeWidth="2" />
        {/* Body */}
        <ellipse cx="62" cy="68" rx="28" ry="23" fill="#26262e" stroke="#111116" strokeWidth="2.8" />
        {/* Paws */}
        <ellipse cx="47" cy="87" rx="10" ry="7" fill="#2d2d37" stroke="#111116" strokeWidth="2.5" />
        <ellipse cx="75" cy="87" rx="10" ry="7" fill="#2d2d37" stroke="#111116" strokeWidth="2.5" />
        {/* Head */}
        <path d="M36,43 L38,16 L54,27 Q62,25 70,27 L86,16 L88,43 Q92,58 76,63 L48,63 Q32,58 36,43 Z" fill="#26262e" stroke="#111116" strokeWidth="2.8" strokeLinejoin="round" />
        {/* Inner ears */}
        <path d="M41,34 L42,22 L51,29 Z" fill="#f472b6" opacity="0.65" />
        <path d="M83,34 L82,22 L73,29 Z" fill="#f472b6" opacity="0.65" />
        {/* Golden eyes */}
        <circle cx="51" cy="43" r="4.2" fill="#fde047" />
        <circle cx="50" cy="41.8" r="1.4" fill="#fff" />
        <circle cx="73" cy="43" r="4.2" fill="#fde047" />
        <circle cx="72" cy="41.8" r="1.4" fill="#fff" />
        {/* Rosy cheeks */}
        <ellipse cx="43" cy="49" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.88" />
        <ellipse cx="81" cy="49" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.88" />
        {/* Smile */}
        <path d="M58,47 Q60,50 62,47 Q64,50 66,47" fill="none" stroke="#fda4af" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'sleeping-tabby') {
    return (
      <svg viewBox="0 0 115 95" className={className} aria-hidden="true">
        {/* Curled sleeping body */}
        <ellipse cx="58" cy="52" rx="44" ry="33" fill="#c77d3e" stroke="#5c3314" strokeWidth="2.8" />
        {/* Tiger stripes */}
        <path d="M36,24 Q42,36 32,46" fill="none" stroke="#6e3c14" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M52,20 Q56,34 48,48" fill="none" stroke="#6e3c14" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M68,21 Q70,35 63,46" fill="none" stroke="#6e3c14" strokeWidth="5" strokeLinecap="round" />
        <path d="M84,29 Q80,41 72,49" fill="none" stroke="#6e3c14" strokeWidth="4.8" strokeLinecap="round" />
        {/* Warm cream face & paw */}
        <ellipse cx="64" cy="64" rx="22" ry="15" fill="#fff4e6" />
        {/* Sleeping closed eyes */}
        <path d="M53,61 Q57,65 61,61" fill="none" stroke="#5c3314" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M67,62 Q71,66 75,62" fill="none" stroke="#5c3314" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="64" cy="66" r="2.2" fill="#f97316" />
        {/* Cozy curled tail */}
        <path d="M24,62 Q38,84 68,78 Q88,75 96,62" fill="none" stroke="#9a5620" strokeWidth="11" strokeLinecap="round" />
        <path d="M24,62 Q38,84 68,78 Q88,75 96,62" fill="none" stroke="#5c3314" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'siamese-cushion') {
    return (
      <svg viewBox="0 0 112 100" className={className} aria-hidden="true">
        {/* Soft pink plush cushion */}
        <ellipse cx="56" cy="76" rx="44" ry="16" fill="#f9a8d4" stroke="#9d174d" strokeWidth="2.5" />
        <ellipse cx="56" cy="71" rx="37" ry="11" fill="#fbcfe8" />
        {/* Body */}
        <ellipse cx="56" cy="58" rx="30" ry="20" fill="#f5f0ea" stroke="#574a42" strokeWidth="2.6" />
        {/* Dark paws resting on cushion */}
        <ellipse cx="44" cy="74" rx="9" ry="5.5" fill="#3a2f2a" stroke="#1f1815" strokeWidth="2" />
        <ellipse cx="66" cy="74" rx="9" ry="5.5" fill="#3a2f2a" stroke="#1f1815" strokeWidth="2" />
        {/* Siamese head */}
        <path d="M31,39 L33,15 L49,25 Q56,23 63,25 L79,15 L81,39 Q85,54 70,58 L42,58 Q27,54 31,39 Z" fill="#f5f0ea" stroke="#574a42" strokeWidth="2.6" strokeLinejoin="round" />
        {/* Dark ears */}
        <path d="M33,29 L33,15 L46,23 Z" fill="#3a2f2a" />
        <path d="M79,29 L79,15 L66,23 Z" fill="#3a2f2a" />
        {/* Chocolate mask */}
        <ellipse cx="56" cy="43" rx="19" ry="13" fill="#3a2f2a" />
        {/* Bright sky-blue eyes */}
        <circle cx="48" cy="42" r="4.2" fill="#38bdf8" />
        <circle cx="47" cy="40.8" r="1.4" fill="#fff" />
        <circle cx="64" cy="42" r="4.2" fill="#38bdf8" />
        <circle cx="63" cy="40.8" r="1.4" fill="#fff" />
        <ellipse cx="56" cy="48" rx="2.6" ry="1.8" fill="#fbcfe8" />
      </svg>
    );
  }

  if (variant === 'ginger-fish') {
    return (
      <svg viewBox="0 0 112 100" className={className} aria-hidden="true">
        {/* Tail */}
        <path d="M84,56 Q102,42 96,26 Q90,22 86,32 Q86,44 76,52" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Body */}
        <ellipse cx="58" cy="62" rx="31" ry="22" fill="#fbbf24" stroke="#92400e" strokeWidth="2.6" />
        {/* Stripes */}
        <path d="M52,43 L56,56 M63,43 L66,57 M74,47 L75,60" stroke="#c2410c" strokeWidth="4.2" strokeLinecap="round" />
        {/* Little paws */}
        <ellipse cx="36" cy="80" rx="8" ry="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2.2" />
        <ellipse cx="64" cy="81" rx="8" ry="6" fill="#fef3c7" stroke="#92400e" strokeWidth="2.2" />
        {/* Head */}
        <path d="M18,45 L20,21 L35,31 Q43,29 51,31 L64,22 L66,45 Q69,59 54,64 L30,64 Q15,59 18,45 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M36,31 L39,40 M46,31 L44,40" stroke="#c2410c" strokeWidth="3.5" strokeLinecap="round" />
        {/* Happy eyes */}
        <circle cx="32" cy="45" r="2.8" fill="#451a03" />
        <circle cx="51" cy="45" r="2.8" fill="#451a03" />
        {/* Blue toy fish in mouth! */}
        <polygon points="48,54 62,48 62,62" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="39" cy="55" rx="12" ry="5.8" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.8" />
        <circle cx="33" cy="54" r="1.4" fill="#fff" />
        <path d="M40,51 L40,59 M45,52 L45,58" stroke="#1e3a8a" strokeWidth="1.3" />
      </svg>
    );
  }

  if (variant === 'calico-look') {
    return (
      <svg viewBox="0 0 110 105" className={className} aria-hidden="true">
        {/* Curled fluffy tail */}
        <path d="M74,80 Q95,72 92,46 Q90,34 83,42 Q81,60 66,70" fill="#fb923c" stroke="#9a3412" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Sitting body */}
        <ellipse cx="52" cy="70" rx="25" ry="23" fill="#fffaf0" stroke="#b45309" strokeWidth="2.5" />
        <path d="M52,48 Q75,55 72,78 Q58,76 54,60 Z" fill="#fb923c" />
        {/* Little paws */}
        <ellipse cx="39" cy="91" rx="8" ry="5" fill="#fff" stroke="#b45309" strokeWidth="2.2" />
        <ellipse cx="60" cy="91" rx="8" ry="5" fill="#fff" stroke="#b45309" strokeWidth="2.2" />
        {/* Tilted-up head looking at butterfly */}
        <ellipse cx="42" cy="43" rx="22" ry="18" transform="rotate(-18 42 43)" fill="#fffaf0" stroke="#b45309" strokeWidth="2.5" />
        <path d="M38,24 L42,10 L53,22 Z" fill="#fb923c" stroke="#9a3412" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M22,34 L17,22 L30,27 Z" fill="#fffaf0" stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Cute blinking eyes */}
        <path d="M32,40 Q36,36 40,40" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="48" cy="41" rx="3" ry="2" fill="#fb7185" opacity="0.6" />
        {/* Tiny golden butterfly on nose! */}
        <path d="M22,19 Q14,12 18,22 Q12,26 22,22 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.4" />
        <path d="M24,19 Q32,12 28,22 Q34,26 24,22 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.4" />
      </svg>
    );
  }

  // grey-chubby
  return (
    <svg viewBox="0 0 110 105" className={className} aria-hidden="true">
      {/* Big chubby round grey body */}
      <ellipse cx="56" cy="60" rx="36" ry="30" fill="#cbd5e1" stroke="#475569" strokeWidth="2.8" />
      <ellipse cx="52" cy="64" rx="22" ry="19" fill="#ffffff" />
      {/* Tabby stripes on grey back */}
      <path d="M74,40 Q68,48 76,55 M82,52 Q74,60 80,68" fill="none" stroke="#64748b" strokeWidth="4.8" strokeLinecap="round" />
      {/* Ears */}
      <path d="M34,36 L34,15 L50,27 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M70,36 L74,16 L84,32 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Cute goofy smile face */}
      <circle cx="48" cy="44" r="3" fill="#1e293b" />
      <circle cx="64" cy="45" r="3" fill="#1e293b" />
      <ellipse cx="56" cy="50" rx="4" ry="2.6" fill="#fb7185" />
      <ellipse cx="40" cy="49" rx="4.2" ry="2.2" fill="#fda4af" opacity="0.7" />
      <ellipse cx="72" cy="50" rx="4.2" ry="2.2" fill="#fda4af" opacity="0.7" />
      {/* Little arms */}
      <ellipse cx="26" cy="62" rx="8" ry="6" fill="#e2e8f0" stroke="#475569" strokeWidth="2.4" />
      <ellipse cx="83" cy="64" rx="8" ry="6" fill="#e2e8f0" stroke="#475569" strokeWidth="2.4" />
    </svg>
  );
}

export function TeddyBiscuitBadge({
  coins,
  className = 'w-20 h-20',
}: {
  coins: number;
  className?: string;
}) {
  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg viewBox="0 0 92 98" className={className} aria-hidden="true">
        {/* Golden glow rim */}
        <path
          d="M46,12 C37,12 31,15 28,20 C20,16 14,22 18,30 C16,35 18,41 22,44 L10,50 C5,53 8,63 16,60 L27,56 L27,70 L20,83 C16,90 28,96 34,88 L41,78 L51,78 L58,88 C64,96 76,90 72,83 L65,70 L65,56 L76,60 C84,63 87,53 82,50 L70,44 C74,41 76,35 74,30 C78,22 72,16 64,20 C61,15 55,12 46,12 Z"
          fill="#fde047"
          stroke="#f59e0b"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Cookie bear body */}
        <circle cx="29" cy="24" r="9.5" fill="#d98943" stroke="#7c3e14" strokeWidth="2.6" />
        <circle cx="63" cy="24" r="9.5" fill="#d98943" stroke="#7c3e14" strokeWidth="2.6" />
        <path
          d="M27,50 L15,55 C10,57 12,62 17,60 L28,57 L28,71 L22,82 C19,87 26,91 30,86 L39,75 L53,75 L62,86 C66,91 73,87 70,82 L64,71 L64,57 L75,60 C80,62 82,57 77,55 L65,50 Z"
          fill="#d98943"
          stroke="#7c3e14"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <ellipse cx="46" cy="36" rx="22" ry="18" fill="#d98943" stroke="#7c3e14" strokeWidth="2.6" />
        {/* Shiny highlight */}
        <ellipse cx="36" cy="26" rx="6" ry="2.8" transform="rotate(-24 36 26)" fill="#f4b371" opacity="0.7" />
        {/* Face */}
        <circle cx="38" cy="35" r="2.7" fill="#4a2208" />
        <circle cx="54" cy="35" r="2.7" fill="#4a2208" />
        <ellipse cx="46" cy="40" rx="2.6" ry="1.9" fill="#4a2208" />
        <path d="M42.5,43 Q46,46 49.5,43" fill="none" stroke="#4a2208" strokeWidth="1.9" strokeLinecap="round" />
        <ellipse cx="32" cy="40" rx="3.4" ry="2" fill="#f472b6" opacity="0.65" />
        <ellipse cx="60" cy="40" rx="3.4" ry="2" fill="#f472b6" opacity="0.65" />
      </svg>
      <span className="absolute -bottom-1 -right-1 min-w-[30px] h-[24px] px-1.5 rounded-full bg-[#3a5a18] border-2 border-[#fde047] text-[#fef08a] font-mono-num text-xs font-extrabold flex items-center justify-center shadow-md">
        ×{coins}
      </span>
    </div>
  );
}
