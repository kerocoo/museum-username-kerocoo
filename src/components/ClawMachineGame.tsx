import React, { useCallback, useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ExternalLink, Gift, X } from 'lucide-react';
import { db } from '../firebase';
import {
  CLAW_PRIZES,
  type ClawPrizeDefinition,
  type ClawWin,
  type LoyaltyCard,
  MAX_DISPLAY_NAME_LEN,
} from '../types';
import { playCuteSound } from '../utils/sound';
import {
  type BuyerTelegramProfile,
  buildTelegramClaimUrl,
  triggerTelegramHaptic,
} from '../utils/telegram';
import {
  type CatPlushVariant,
  CuteCatPlush,
  TeddyBiscuitBadge,
} from './CuteCatPlushies';

interface ClawMachineGameProps {
  profile: BuyerTelegramProfile;
  card: LoyaltyCard | null;
  ownerTelegramUrl: string;
  onWinRecorded?: (win: ClawWin) => void;
}

type ClawPhase =
  | 'idle'
  | 'committing'
  | 'dropping'
  | 'grabbing'
  | 'lifting'
  | 'carrying'
  | 'releasing'
  | 'tumbling';

interface PlushEntity {
  id: string;
  variant: CatPlushVariant;
  x: number; // % from left (0..100)
  y: number; // px from bottom of glass chamber
  rotate: number; // deg
  scale: number;
  zIndex: number;
}

const CHUTE_X = 7;
const MIN_CLAW_X = 24;
const MAX_CLAW_X = 88;
const GLASS_HEIGHT = 365;
const CLAW_BASE_Y = 74; // shaft height at rest (px from top)
const PRONG_HOLD_OFFSET = 32; // distance below claw head center where plush sits

const INITIAL_PILE: PlushEntity[] = [
  // Back/bottom layer (resting near floor)
  { id: 'p1', variant: 'calico-look', x: 29, y: -4, rotate: -6, scale: 1.0, zIndex: 12 },
  { id: 'p2', variant: 'siamese-cushion', x: 52, y: -2, rotate: 4, scale: 0.96, zIndex: 13 },
  { id: 'p3', variant: 'ginger-fish', x: 74, y: -2, rotate: -3, scale: 1.0, zIndex: 14 },
  { id: 'p4', variant: 'box-white', x: 91, y: 2, rotate: 6, scale: 0.88, zIndex: 11 },
  // Top overlapping pile layer (matches screenshot composition!)
  { id: 'p5', variant: 'black-bow', x: 28, y: 68, rotate: -5, scale: 1.04, zIndex: 16 },
  { id: 'p6', variant: 'sleeping-tabby', x: 51, y: 64, rotate: 8, scale: 1.06, zIndex: 17 },
  { id: 'p7', variant: 'siamese-cushion', x: 73, y: 68, rotate: -6, scale: 0.98, zIndex: 15 },
  { id: 'p8', variant: 'grey-chubby', x: 90, y: 58, rotate: 9, scale: 0.95, zIndex: 16 },
];

const PLUSH_VARIANTS: CatPlushVariant[] = [
  'box-white',
  'black-bow',
  'sleeping-tabby',
  'siamese-cushion',
  'ginger-fish',
  'calico-look',
  'grey-chubby',
];

function pickWeightedPrize(): ClawPrizeDefinition {
  const totalWeight = CLAW_PRIZES.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const prize of CLAW_PRIZES) {
    r -= prize.weight;
    if (r <= 0) return prize;
  }
  return CLAW_PRIZES[0];
}

function generateClaimCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KRC-${suffix}`;
}

function PawPrintBackground() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="kerocoo-paws"
          width="88"
          height="88"
          patternUnits="userSpaceOnUse"
        >
          {/* Soft taupe paw */}
          <g transform="translate(18 20) rotate(-18)" fill="#d8c3c2" opacity="0.72">
            <ellipse cx="0" cy="4" rx="7" ry="5.5" />
            <circle cx="-6.5" cy="-3.5" r="2.7" />
            <circle cx="-2.2" cy="-6.8" r="2.8" />
            <circle cx="2.7" cy="-6.5" r="2.8" />
            <circle cx="6.8" cy="-3" r="2.6" />
          </g>
          {/* Soft peach-gold paw */}
          <g transform="translate(64 58) rotate(22)" fill="#e7d0b6" opacity="0.75">
            <ellipse cx="0" cy="4" rx="6.8" ry="5.2" />
            <circle cx="-6.2" cy="-3.2" r="2.6" />
            <circle cx="-2" cy="-6.4" r="2.6" />
            <circle cx="2.8" cy="-6" r="2.6" />
            <circle cx="6.4" cy="-2.8" r="2.5" />
          </g>
          {/* Soft rose paw */}
          <g transform="translate(64 14) rotate(12)" fill="#f3cfd9" opacity="0.7">
            <ellipse cx="0" cy="3.5" rx="5.6" ry="4.4" />
            <circle cx="-5.1" cy="-2.8" r="2.1" />
            <circle cx="-1.6" cy="-5.4" r="2.2" />
            <circle cx="2.3" cy="-5" r="2.2" />
            <circle cx="5.2" cy="-2.3" r="2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#kerocoo-paws)" />
    </svg>
  );
}

export function ClawMachineGame({
  profile,
  card,
  ownerTelegramUrl,
  onWinRecorded,
}: ClawMachineGameProps) {
  const [pile, setPile] = useState<PlushEntity[]>(INITIAL_PILE);
  const [clawX, setClawX] = useState(52);
  const [shaftHeight, setShaftHeight] = useState(CLAW_BASE_Y);
  const [clawSway, setClawSway] = useState(0); // pendulum angle in deg
  const [clawOpenDeg, setClawOpenDeg] = useState(14); // 0 = closed diamond, 32 = wide open
  const [phase, setPhase] = useState<ClawPhase>('idle');
  const [caughtPlush, setCaughtPlush] = useState<{
    id: string;
    variant: CatPlushVariant;
    x: number;
    y: number; // top px inside glass when tumbling
    rot: number;
  } | null>(null);
  const [wigglingId, setWigglingId] = useState<string | null>(null);
  const [joystickTilt, setJoystickTilt] = useState(0); // -1 .. 1
  const [grabPressed, setGrabPressed] = useState(false);
  const [coinShake, setCoinShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [revealedWin, setRevealedWin] = useState<{
    win: ClawWin;
    variant: CatPlushVariant;
  } | null>(null);
  const [showPrizePool, setShowPrizePool] = useState(false);

  // Refs for real-time 60fps animation loop
  const clawXRef = useRef(52);
  const velXRef = useRef(0);
  const swayRef = useRef(0);
  const swayVelRef = useRef(0);
  const joyInputRef = useRef(0); // -1..1
  const targetXRef = useRef<number | null>(null);
  const phaseRef = useRef<ClawPhase>('idle');
  const joyCenterXRef = useRef<number | null>(null);
  const glassRef = useRef<HTMLDivElement | null>(null);
  const joySocketRef = useRef<HTMLDivElement | null>(null);

  const coins = card?.coins ?? 0;
  const isBusy = phase !== 'idle';

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Smooth continuous physics loop for joystick movement & pendulum sway
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      let prevVel = velXRef.current;

      if (phaseRef.current === 'idle') {
        const joy = joyInputRef.current;
        if (Math.abs(joy) > 0.08) {
          targetXRef.current = null;
          velXRef.current = joy * 46; // smooth % per second
        } else if (targetXRef.current !== null) {
          const diff = targetXRef.current - clawXRef.current;
          if (Math.abs(diff) < 0.6) {
            clawXRef.current = targetXRef.current;
            targetXRef.current = null;
            velXRef.current = 0;
          } else {
            velXRef.current = Math.max(-52, Math.min(52, diff * 6.5));
          }
        } else {
          velXRef.current *= Math.pow(0.001, dt);
          if (Math.abs(velXRef.current) < 0.2) velXRef.current = 0;
        }

        const nextX = Math.max(
          MIN_CLAW_X,
          Math.min(MAX_CLAW_X, clawXRef.current + velXRef.current * dt)
        );
        if (nextX === MIN_CLAW_X || nextX === MAX_CLAW_X) {
          velXRef.current = 0;
        }
        clawXRef.current = nextX;
        setClawX(nextX);
      } else {
        prevVel = 0;
      }

      // Spring-damper pendulum physics driven by horizontal acceleration
      const accel = (velXRef.current - prevVel) / Math.max(dt, 0.008);
      const targetForce = -accel * 0.14;
      const stiffness = 36;
      const damping = 5.4;
      swayVelRef.current += (targetForce - stiffness * swayRef.current - damping * swayVelRef.current) * dt;
      swayRef.current = Math.max(-18, Math.min(18, swayRef.current + swayVelRef.current * dt));
      if (Math.abs(swayRef.current) > 0.05 || Math.abs(swayVelRef.current) > 0.05) {
        setClawSway(swayRef.current);
      } else if (swayRef.current !== 0) {
        swayRef.current = 0;
        setClawSway(0);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Keyboard support (Left/Right/Space/Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'idle') return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        joyInputRef.current = -1;
        setJoystickTilt(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        joyInputRef.current = 1;
        setJoystickTilt(1);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'a' ||
        e.key === 'A' ||
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'D'
      ) {
        joyInputRef.current = 0;
        setJoystickTilt(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Joystick pointer handlers (real tactile dragging!)
  const updateJoystickFromClientX = useCallback((clientX: number) => {
    const center = joyCenterXRef.current;
    if (center === null) return;
    const raw = (clientX - center) / 34;
    const clamped = Math.max(-1, Math.min(1, raw));
    joyInputRef.current = clamped;
    setJoystickTilt(clamped);
  }, []);

  const handleJoystickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isBusy) return;
    setErrorMsg(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = joySocketRef.current?.getBoundingClientRect();
    joyCenterXRef.current = rect ? rect.left + rect.width / 2 : e.clientX;
    updateJoystickFromClientX(e.clientX);
    triggerTelegramHaptic('light');
  };

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyCenterXRef.current === null || isBusy) return;
    updateJoystickFromClientX(e.clientX);
  };

  const handleJoystickUp = () => {
    joyCenterXRef.current = null;
    joyInputRef.current = 0;
    setJoystickTilt(0);
  };

  const handleGlassTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isBusy || !glassRef.current) return;
    setErrorMsg(null);
    const rect = glassRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    targetXRef.current = Math.max(MIN_CLAW_X, Math.min(MAX_CLAW_X, pct));
    playCuteSound('pop');
    triggerTelegramHaptic('light');
  };

  const findPlushUnderClaw = (currentX: number): PlushEntity => {
    let best = pile[0];
    let bestScore = Infinity;
    for (const p of pile) {
      const dist = Math.abs(p.x - currentX);
      // Strongly prefer the highest/top plush directly under the claw!
      const heightBonus = p.y > 40 ? -6 : 0;
      const score = dist + heightBonus;
      if (score < bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return best;
  };

  const handleGrab = async () => {
    if (isBusy) return;
    setErrorMsg(null);
    joyInputRef.current = 0;
    targetXRef.current = null;
    setJoystickTilt(0);
    setGrabPressed(true);
    window.setTimeout(() => setGrabPressed(false), 180);

    if (!card || coins < 1) {
      setCoinShake(true);
      window.setTimeout(() => setCoinShake(false), 450);
      setErrorMsg(
        'Koin kamu belum cukup! Kumpulkan 7 stamp (min. belanja Rp 20.000/stamp) untuk dapat 1 koin capit.'
      );
      triggerTelegramHaptic('warning');
      return;
    }

    const wonPrize = pickWeightedPrize();
    const claimCode = generateClaimCode();
    const winId = `win_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanDisplayName = profile.displayName
      .trim()
      .slice(0, MAX_DISPLAY_NAME_LEN);
    const targetPlush = findPlushUnderClaw(clawXRef.current);

    setPhase('committing');
    playCuteSound('chime');
    triggerTelegramHaptic('medium');

    try {
      const batch = writeBatch(db);
      const cardRef = doc(db, 'loyaltyCards', profile.handleKey);
      const winRef = doc(db, 'clawWins', winId);

      batch.update(cardRef, {
        coins: card.coins - 1,
        totalWins: (card.totalWins || 0) + 1,
        updatedAt: serverTimestamp(),
      });

      batch.set(winRef, {
        handleKey: profile.handleKey,
        buyerUsername: card.buyerUsername || profile.username,
        ...(cleanDisplayName ? { displayName: cleanDisplayName } : {}),
        toyKind: wonPrize.toyKind,
        prizeLabel: wonPrize.label,
        claimCode,
        claimStatus: 'unclaimed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      const recordedWin: ClawWin = {
        id: winId,
        handleKey: profile.handleKey,
        buyerUsername: card.buyerUsername || profile.username,
        displayName: cleanDisplayName || undefined,
        toyKind: wonPrize.toyKind,
        prizeLabel: wonPrize.label,
        claimCode,
        claimStatus: 'unclaimed',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Calculate exact drop height so the claw hugs the targeted plushie realistically!
      const plushCenterYFromTop = GLASS_HEIGHT - (targetPlush.y + 52);
      const dropShaftHeight = Math.max(
        130,
        Math.min(275, plushCenterYFromTop - 28)
      );

      // Step 1: Open wide & descend straight down onto the plushie pile
      setClawOpenDeg(30);
      setPhase('dropping');
      setShaftHeight(dropShaftHeight);
      swayRef.current = 2.5;
      setClawSway(2.5);

      // Step 2: Impact wiggle & pinch diamond pincer arms shut around that exact cat!
      window.setTimeout(() => {
        setPhase('grabbing');
        setWigglingId(targetPlush.id);
        setClawOpenDeg(-4);
        playCuteSound('pop');
        triggerTelegramHaptic('light');
      }, 720);

      // Step 3: Lift the caught cat out of the pile with gentle wobble!
      window.setTimeout(() => {
        setWigglingId(null);
        setPile((prev) => prev.filter((item) => item.id !== targetPlush.id));
        setCaughtPlush({
          id: targetPlush.id,
          variant: targetPlush.variant,
          x: clawXRef.current,
          y: dropShaftHeight + PRONG_HOLD_OFFSET,
          rot: 0,
        });
        setPhase('lifting');
        setShaftHeight(CLAW_BASE_Y);
        swayRef.current = -7;
        setClawSway(-7);
      }, 1150);

      // Step 4: Glide left over the yellow divider bar to the prize drop chute
      window.setTimeout(() => {
        setPhase('carrying');
        clawXRef.current = CHUTE_X;
        setClawX(CHUTE_X);
        swayRef.current = 9;
        setClawSway(9);
      }, 1980);

      // Step 5: Open pincers & physically tumble the plushie down into the chute!
      window.setTimeout(() => {
        setPhase('releasing');
        setClawOpenDeg(28);
        playCuteSound('chime');
        triggerTelegramHaptic('success');
      }, 2800);

      window.setTimeout(() => {
        setPhase('tumbling');
        setCaughtPlush((prev) =>
          prev
            ? {
                ...prev,
                x: CHUTE_X,
                y: GLASS_HEIGHT + 90,
                rot: -32,
              }
            : null
        );
      }, 2880);

      // Step 6: Refill pile softly, reset claw, and reveal the real prize!
      window.setTimeout(() => {
        const refillVariant =
          PLUSH_VARIANTS[Math.floor(Math.random() * PLUSH_VARIANTS.length)];
        setPile((prev) => [
          ...prev,
          {
            ...targetPlush,
            id: `p_${Date.now()}`,
            variant: refillVariant,
          },
        ]);
        setCaughtPlush(null);
        setClawOpenDeg(14);
        setPhase('idle');
        clawXRef.current = 52;
        setClawX(52);
        swayRef.current = 0;
        setClawSway(0);
        setRevealedWin({ win: recordedWin, variant: targetPlush.variant });
        onWinRecorded?.(recordedWin);
      }, 3450);
    } catch {
      setPhase('idle');
      setShaftHeight(CLAW_BASE_Y);
      setClawOpenDeg(14);
      setCaughtPlush(null);
      setErrorMsg(
        'Gagal memproses permainan. Pastikan koin masih tersedia dan koneksi stabil, lalu coba lagi.'
      );
      triggerTelegramHaptic('warning');
    }
  };

  const claimMessage = revealedWin
    ? `Halo owner @duckLingy! Saya ${revealedWin.win.buyerUsername}${
        revealedWin.win.displayName &&
        revealedWin.win.displayName !== revealedWin.win.buyerUsername
          ? ` (${revealedWin.win.displayName})`
          : ''
      } mau klaim hadiah Mesin Capit:\n🎁 Hadiah: ${revealedWin.win.prizeLabel}\n🔑 Kode Klaim: ${revealedWin.win.claimCode}`
    : '';

  // Compute thick articulated diamond pincer angles matching the smiling yellow claw screenshot
  const leftArmAngle = 22 + clawOpenDeg * 0.9;
  const rightArmAngle = -(22 + clawOpenDeg * 0.9);
  const forearmClose = clawOpenDeg > 20 ? 12 : 42;

  return (
    <div className="space-y-4">
      {/* Main Kawaii Claw Machine Cabinet */}
      <div className="relative max-w-[390px] mx-auto rounded-[2.2rem] bg-gradient-to-b from-[#fff9fb] via-[#fff2f6] to-[#ffe6ef] border-[5px] border-white shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_0_3px_rgba(120,62,80,0.22)] overflow-hidden select-none">
        {/* Top Compact Glass Header Overlay (minimal, zero clutter) */}
        <div
          ref={glassRef}
          onClick={handleGlassTap}
          role="presentation"
          className="relative w-full overflow-hidden cursor-pointer"
          style={{
            height: `${GLASS_HEIGHT}px`,
            background:
              'linear-gradient(180deg, #fff6f8 0%, #fceef3 68%, #f7e3ec 100%)',
          }}
        >
          {/* Floating Pastel Paw Prints Pattern */}
          <PawPrintBackground />

          {/* Tiny glass corner sheen */}
          <div
            className="absolute inset-0 pointer-events-none z-30"
            style={{
              background:
                'linear-gradient(122deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.06) 28%, transparent 28%, transparent 62%, rgba(255,255,255,0.18) 62%, transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Compact Floating Title Pill */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-[#e5b5c5] shadow-sm">
            <p className="text-[11px] font-extrabold tracking-wide text-[#7c3d52] whitespace-nowrap">
              Mesin Capit Kerocoo
            </p>
          </div>

          {/* Prize Chute Zone (left of tall yellow bar) */}
          <div
            className="absolute bottom-0 left-0 top-[44%] w-[12%] bg-gradient-to-b from-[#e8c6d3]/20 to-[#d5a9ba]/55 pointer-events-none z-10"
            aria-hidden="true"
          />

          {/* Iconic Tall Yellow-Gold Glass Divider Bar (matches screenshot!) */}
          <div
            className="absolute bottom-0 left-[11.5%] w-[13px] h-[54%] rounded-t-full z-[25] pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, #f59e0b 0%, #fef08a 38%, #facc15 65%, #d97706 100%)',
              border: '2px solid #92400e',
              boxShadow: '2px 0 8px rgba(180,83,9,0.22)',
            }}
            aria-hidden="true"
          />

          {/* Cute Smiling Yellow Claw Assembly */}
          <div
            className="absolute top-0 z-[25] pointer-events-none"
            style={{
              left: `${clawX}%`,
              transform: 'translateX(-50%)',
              transition:
                phase === 'carrying'
                  ? 'left 820ms cubic-bezier(0.38, 0, 0.25, 1)'
                  : 'none',
            }}
          >
            {/* Rigid Metallic Shaft Descending from Top */}
            <div className="relative flex flex-col items-center">
              <div
                className="w-[16px] border-x-[2.5px] border-[#64748b] relative"
                style={{
                  height: `${shaftHeight}px`,
                  background:
                    'linear-gradient(90deg, #cbd5e1 0%, #ffffff 42%, #94a3b8 100%)',
                  transition:
                    phase === 'dropping'
                      ? 'height 700ms cubic-bezier(0.35, 0, 0.7, 1)'
                      : phase === 'lifting'
                        ? 'height 800ms cubic-bezier(0.2, 0.85, 0.35, 1)'
                        : 'height 180ms ease-out',
                }}
              >
                {/* Metal sleeve collar */}
                <div className="absolute bottom-0 -left-[4px] w-[19px] h-[14px] rounded-sm bg-gradient-to-r from-[#cbd5e1] via-white to-[#94a3b8] border-2 border-[#64748b]" />
              </div>

              {/* Pendulum Head + Smiling Yellow Cap + Articulated Diamond Pincers */}
              <div
                className="relative -mt-[2px] origin-top"
                style={{
                  transform: `rotate(${clawSway}deg)`,
                  transition:
                    phase === 'carrying' || phase === 'lifting'
                      ? 'transform 450ms ease-out'
                      : 'none',
                }}
              >
                {/* Smiling Yellow Trapezoid Face Cap */}
                <svg
                  width="54"
                  height="34"
                  viewBox="0 0 54 34"
                  className="relative z-20 -mt-1"
                  aria-hidden="true"
                >
                  <path
                    d="M15,2 L39,2 L48,29 L6,29 Z"
                    fill="#fde047"
                    stroke="#a16207"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Cute highlight */}
                  <path d="M18,6 L34,6" stroke="#fef9c3" strokeWidth="2.4" strokeLinecap="round" />
                  {/* Smiling eyes & mouth */}
                  <ellipse cx="22" cy="14" rx="2.4" ry="3.2" fill="#422006" />
                  <ellipse cx="32" cy="14" rx="2.4" ry="3.2" fill="#422006" />
                  <path
                    d="M23,21 Q27,25.5 31,21"
                    fill="none"
                    stroke="#422006"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <ellipse cx="16.5" cy="19" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.55" />
                  <ellipse cx="37.5" cy="19" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.55" />
                </svg>

                {/* Left Articulated Thick Silver Pincer Arm */}
                <div
                  className="absolute top-[22px] left-[2px] origin-top-right z-10"
                  style={{
                    transform: `rotate(${leftArmAngle}deg)`,
                    transition: 'transform 340ms cubic-bezier(0.3, 0.9, 0.4, 1)',
                  }}
                >
                  <svg width="26" height="58" viewBox="0 0 26 58" aria-hidden="true">
                    {/* Upper diagonal segment */}
                    <path
                      d="M22,4 L8,34"
                      stroke="#64748b"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <path
                      d="M22,4 L8,34"
                      stroke="#e2e8f0"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    {/* Lower bent inward claw tip */}
                    <g
                      transform={`translate(8,34) rotate(${-forearmClose})`}
                      style={{ transition: 'transform 340ms ease-out' }}
                    >
                      <path
                        d="M0,0 L16,22"
                        stroke="#64748b"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d="M0,0 L16,22"
                        stroke="#cbd5e1"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>

                {/* Right Articulated Thick Silver Pincer Arm */}
                <div
                  className="absolute top-[22px] right-[2px] origin-top-left z-10"
                  style={{
                    transform: `rotate(${rightArmAngle}deg)`,
                    transition: 'transform 340ms cubic-bezier(0.3, 0.9, 0.4, 1)',
                  }}
                >
                  <svg width="26" height="58" viewBox="0 0 26 58" aria-hidden="true">
                    <path
                      d="M4,4 L18,34"
                      stroke="#64748b"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <path
                      d="M4,4 L18,34"
                      stroke="#e2e8f0"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <g
                      transform={`translate(18,34) rotate(${forearmClose})`}
                      style={{ transition: 'transform 340ms ease-out' }}
                    >
                      <path
                        d="M0,0 L-16,22"
                        stroke="#64748b"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d="M0,0 L-16,22"
                        stroke="#cbd5e1"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>

                {/* Caught Plushie Cradled Inside the Diamond Pincers! */}
                {caughtPlush &&
                  (phase === 'lifting' ||
                    phase === 'carrying' ||
                    phase === 'releasing') && (
                    <div
                      className="absolute top-[30px] left-1/2 -translate-x-1/2 z-[15] pointer-events-none"
                      style={{
                        opacity: phase === 'releasing' ? 0 : 1,
                      }}
                    >
                      <CuteCatPlush
                        variant={caughtPlush.variant}
                        className="w-[82px] h-[78px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.2)]"
                      />
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* Tumbling Plushie Dropping into the Left Chute with Gravity */}
          {caughtPlush && phase === 'tumbling' && (
            <div
              className="absolute z-20 pointer-events-none"
              style={{
                left: `${caughtPlush.x}%`,
                top: `${caughtPlush.y}px`,
                transform: `translate(-50%, 0) rotate(${caughtPlush.rot}deg)`,
                transition:
                  'top 520ms cubic-bezier(0.55, 0, 1, 0.45), transform 520ms ease-in',
              }}
            >
              <CuteCatPlush
                variant={caughtPlush.variant}
                className="w-[74px] h-[70px] drop-shadow-md"
              />
            </div>
          )}

          {/* Piled Adorable Cat Plushies */}
          {pile.map((plush) => {
            const isWiggling = wigglingId === plush.id;
            return (
              <div
                key={plush.id}
                className={`absolute pointer-events-none transition-transform duration-200 ${
                  isWiggling ? 'animate-bounce' : ''
                }`}
                style={{
                  left: `${plush.x}%`,
                  bottom: `${plush.y}px`,
                  transform: `translateX(-50%) rotate(${plush.rotate}deg) scale(${plush.scale})`,
                  zIndex: plush.zIndex,
                }}
              >
                <CuteCatPlush
                  variant={plush.variant}
                  className="w-[92px] h-[88px] drop-shadow-[0_4px_4px_rgba(120,62,80,0.16)]"
                />
              </div>
            );
          })}

          {/* Committing subtle chip */}
          {phase === 'committing' && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-[#7c3d52]/90 text-white text-[11px] font-bold shadow-md">
              Memasukkan koin...
            </div>
          )}
        </div>

        {/* Clean White-Lavender Control Deck (Exact 3-Part Layout!) */}
        <div
          className="relative px-5 pt-4 pb-5 space-y-3 border-t-4 border-[#cbd5e1]"
          style={{
            background:
              'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 65%, #e8eef5 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            {/* LEFT: Cute Teddy Biscuit Coin Badge */}
            <button
              type="button"
              onClick={() => {
                if (coins < 1) {
                  setCoinShake(true);
                  window.setTimeout(() => setCoinShake(false), 450);
                  setErrorMsg(
                    'Koin kosong! Kumpulkan 7 stamp (min. Rp 20.000/stamp) untuk dapat 1 koin.'
                  );
                } else {
                  setErrorMsg(null);
                  playCuteSound('pop');
                }
              }}
              aria-label={`Saldo koin kamu: ${coins}`}
              className={`shrink-0 transition-transform active:scale-95 cursor-pointer ${
                coinShake ? 'animate-pulse scale-105' : ''
              }`}
            >
              <TeddyBiscuitBadge coins={coins} className="w-[74px] h-[78px]" />
            </button>

            {/* CENTER: Interactive Draggable Orange Ball Joystick! */}
            <div
              ref={joySocketRef}
              onPointerDown={handleJoystickDown}
              onPointerMove={handleJoystickMove}
              onPointerUp={handleJoystickUp}
              onPointerCancel={handleJoystickUp}
              role="slider"
              aria-label="Geser joystick kiri atau kanan untuk menggerakkan capit"
              aria-valuemin={MIN_CLAW_X}
              aria-valuemax={MAX_CLAW_X}
              aria-valuenow={Math.round(clawX)}
              tabIndex={0}
              className="relative w-[96px] h-[96px] flex items-center justify-center touch-none cursor-grab active:cursor-grabbing shrink-0"
            >
              {/* Metallic socket with golden ring */}
              <svg
                width="82"
                height="62"
                viewBox="0 0 82 62"
                className="absolute bottom-1 pointer-events-none"
                aria-hidden="true"
              >
                <ellipse
                  cx="41"
                  cy="34"
                  rx="36"
                  ry="24"
                  fill="#fde047"
                  stroke="#d97706"
                  strokeWidth="3"
                />
                <ellipse
                  cx="41"
                  cy="34"
                  rx="31"
                  ry="19.5"
                  fill="#64748b"
                  stroke="#1e293b"
                  strokeWidth="2.8"
                />
                <ellipse
                  cx="41"
                  cy="31"
                  rx="23"
                  ry="13"
                  fill="#94a3b8"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                />
                <ellipse cx="41" cy="31" rx="13" ry="7.5" fill="#334155" />
              </svg>

              {/* Tilting yellow shaft + glossy big orange ball! */}
              <div
                className="absolute bottom-[28px] origin-bottom pointer-events-none flex flex-col items-center"
                style={{
                  transform: `rotate(${joystickTilt * 28}deg)`,
                  transition:
                    joyCenterXRef.current === null
                      ? 'transform 220ms cubic-bezier(0.25, 1.4, 0.5, 1)'
                      : 'none',
                }}
              >
                {/* Glossy Orange Ball */}
                <div
                  className="w-[46px] h-[46px] rounded-full border-[2.8px] border-[#9a3412] -mb-1 relative z-10 shadow-md"
                  style={{
                    background:
                      'radial-gradient(circle at 34% 28%, #fdba74 0%, #f97316 42%, #ea580c 82%, #c2410c 100%)',
                  }}
                >
                  <span className="absolute top-[7px] left-[9px] w-[14px] h-[9px] rounded-full bg-white/55 -rotate-[25deg]" />
                </div>
                {/* Yellow shaft */}
                <div className="w-[12px] h-[30px] bg-gradient-to-r from-[#facc15] via-[#fef08a] to-[#eab308] border-x-[2.4px] border-[#854d0e] rounded-b-sm" />
              </div>
            </div>

            {/* RIGHT: Round Glossy Pink Star Grab Button! */}
            <button
              type="button"
              disabled={isBusy}
              onClick={handleGrab}
              aria-label={coins < 1 ? 'Koin kosong' : 'Capit sekarang (1 koin)'}
              className={`relative w-[84px] h-[84px] rounded-full flex items-center justify-center shrink-0 transition-transform cursor-pointer disabled:cursor-not-allowed ${
                grabPressed ? 'translate-y-1 scale-95' : 'hover:scale-105'
              } ${coins < 1 ? 'grayscale-[0.45] opacity-80' : ''}`}
            >
              <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
                {/* Gold outer ring */}
                <circle cx="42" cy="43" r="38" fill="#facc15" stroke="#d97706" strokeWidth="3.2" />
                {/* Dark pink base skirt */}
                <ellipse cx="42" cy="47" rx="32" ry="28" fill="#be185d" stroke="#701a3f" strokeWidth="2.6" />
                {/* Glossy pink top cap */}
                <ellipse
                  cx="42"
                  cy={grabPressed ? 42 : 38}
                  rx="30"
                  ry="25"
                  fill="url(#pinkBtnGrad)"
                  stroke="#9d174d"
                  strokeWidth="2.4"
                />
                <defs>
                  <radialGradient id="pinkBtnGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ff9ec2" />
                    <stop offset="55%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#db2777" />
                  </radialGradient>
                </defs>
                {/* Shiny highlight crescent */}
                <ellipse
                  cx="31"
                  cy={grabPressed ? 31 : 27}
                  rx="11"
                  ry="5.5"
                  transform="rotate(-24 31 27)"
                  fill="#ffffff"
                  opacity="0.45"
                />
                {/* Cute chunky yellow star icon */}
                <path
                  d="M42,22 L47.4,32.6 L59,34.4 L50.6,42.6 L52.6,54.2 L42,48.6 L31.4,54.2 L33.4,42.6 L25,34.4 L36.6,32.6 Z"
                  fill="#fde047"
                  stroke="#ca8a04"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  transform={grabPressed ? 'translate(0, 4)' : undefined}
                />
                <path
                  d="M39,28 L35,34"
                  stroke="#fef9c3"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  transform={grabPressed ? 'translate(0, 4)' : undefined}
                />
              </svg>
            </button>
          </div>

          <p className="text-[11px] font-semibold text-center text-[#64748b]">
            {isBusy
              ? 'Sedang mencapit hadiah...'
              : 'Geser joystick oranye lalu tekan tombol bintang pink!'}
          </p>

          {errorMsg && (
            <p className="text-xs text-rose-900 bg-rose-100 border border-rose-300 rounded-xl px-3 py-2 text-center font-medium">
              {errorMsg}
            </p>
          )}

          {/* Toggleable 13 Mystery Prize Pool */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowPrizePool((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7c3d52] hover:text-[#572637] underline cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>
                {showPrizePool
                  ? 'Sembunyikan Daftar Hadiah'
                  : 'Intip Daftar 13 Hadiah Misteri'}
              </span>
            </button>
          </div>

          {showPrizePool && (
            <div className="rounded-2xl bg-white/95 border border-[#e5b5c5] p-3 space-y-2 text-[#4c2432]">
              <p className="text-[11px] font-bold text-center text-[#7c3d52]">
                Setiap boneka berisi salah satu hadiah berikut:
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {CLAW_PRIZES.map((prize) => (
                  <span
                    key={prize.id}
                    className="px-2.5 py-1 rounded-full bg-[#fff1f5] border border-[#f5c2d3] text-[11px] font-semibold text-[#5c2538]"
                  >
                    {prize.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Celebratory Prize Reveal Modal */}
      {revealedWin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claw-win-title"
          onClick={() => setRevealedWin(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[2rem] bg-gradient-to-b from-[#fff9fb] to-[#fce7f3] border-4 border-white shadow-[0_24px_70px_rgba(0,0,0,0.55),0_0_0_3px_rgba(190,24,93,0.25)] p-6 text-center space-y-4 text-[#4a182c]"
          >
            <button
              type="button"
              onClick={() => setRevealedWin(null)}
              aria-label="Tutup hadiah"
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-[#4a182c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs font-extrabold uppercase tracking-wider text-[#be185d]">
              Yeay! Kamu Berhasil Dapat Hadiah
            </p>

            <div className="flex items-center justify-center py-1">
              <div className="relative p-3 rounded-full bg-white shadow-md border-2 border-[#f9a8d4]">
                <CuteCatPlush variant={revealedWin.variant} className="w-24 h-24" />
              </div>
            </div>

            <div className="space-y-1">
              <h4
                id="claw-win-title"
                className="font-display-serif text-2xl sm:text-3xl font-bold text-[#4a182c] break-words"
              >
                {revealedWin.win.prizeLabel}
              </h4>
              <p className="text-xs font-semibold text-[#831843]">
                Penerima: {revealedWin.win.buyerUsername}
              </p>
              <p className="inline-block px-3 py-1 rounded-full bg-[#7c2d4d] text-white font-mono-num text-xs font-bold tracking-wider mt-1">
                Kode Klaim: {revealedWin.win.claimCode}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={buildTelegramClaimUrl(ownerTelegramUrl, claimMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] rounded-full bg-gradient-to-r from-[#ec4899] to-[#db2777] hover:from-[#f472b6] hover:to-[#ec4899] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <span>Klaim Hadiah ke Owner</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setRevealedWin(null)}
                className="w-full min-h-[40px] rounded-full bg-white hover:bg-[#fff1f5] border border-[#f5c2d3] text-xs font-bold text-[#7c2d4d] cursor-pointer"
              >
                Tutup &amp; Lihat Riwayat Hadiah
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
