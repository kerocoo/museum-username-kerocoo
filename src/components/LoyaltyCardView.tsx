import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  Check,
  Coins,
  ExternalLink,
  Gift,
  Pencil,
  Sparkles,
  Stamp,
  UserCheck,
  UserCircle2,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  type ClawWin,
  formatClawPrizeLabelForBuyer,
  formatRupiah,
  type LoyaltyCard,
  MIN_STAMP_PURCHASE_RP,
  STAMPS_PER_COIN,
} from '../types';
import {
  type BuyerTelegramProfile,
  buildTelegramClaimUrl,
  normalizeBuyerHandle,
  saveManualBuyerHandle,
} from '../utils/telegram';
import {
  type BuyerProfileStyle,
  resolveBuyerDisplayName,
} from '../utils/buyerProfileStyle';
import { ClawMachineGame } from './ClawMachineGame';
import { PlushieToySvg } from './PlushieToySvg';
import { CustomNameFrame, EmbroideredAvatar } from './FramedBuyerIdentity';

interface LoyaltyCardViewProps {
  tgProfile: BuyerTelegramProfile | null;
  profileStyle: BuyerProfileStyle;
  onOpenEditProfile: () => void;
  onUpdateManualProfile: (profile: BuyerTelegramProfile | null) => void;
  ownerTelegramUrl: string;
}

function getCreatedAtMillis(val: unknown): number {
  if (!val) return 0;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis?: unknown }).toMillis === 'function') {
      try {
        return (val as { toMillis: () => number }).toMillis();
      } catch {
        // Fall through to seconds field
      }
    }
    if ('seconds' in val && typeof (val as { seconds?: unknown }).seconds === 'number') {
      return (val as { seconds: number }).seconds * 1000;
    }
  }
  return 0;
}

function formatWinDate(val: unknown): string {
  const ms = getCreatedAtMillis(val);
  if (!ms) return 'Baru saja';
  return new Date(ms).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function LoyaltyCardView({
  tgProfile,
  profileStyle,
  onOpenEditProfile,
  onUpdateManualProfile,
  ownerTelegramUrl,
}: LoyaltyCardViewProps) {
  const [manualInput, setManualInput] = useState(
    tgProfile && !tgProfile.isTelegram ? tgProfile.username : ''
  );
  const [manualError, setManualError] = useState<string | null>(null);
  const [card, setCard] = useState<LoyaltyCard | null>(null);
  const [loadingCard, setLoadingCard] = useState(false);
  const [wins, setWins] = useState<ClawWin[]>([]);
  const [loadingWins, setLoadingWins] = useState(false);
  const machineRef = useRef<HTMLDivElement | null>(null);

  const handleKey = tgProfile?.handleKey || '';

  useEffect(() => {
    if (!handleKey) {
      setCard(null);
      setLoadingCard(false);
      return;
    }

    setLoadingCard(true);
    const ref = doc(db, 'loyaltyCards', handleKey);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCard({
            id: snap.id,
            handleKey: String(data.handleKey || snap.id),
            buyerUsername: String(data.buyerUsername || tgProfile?.username || ''),
            displayName: data.displayName ? String(data.displayName) : undefined,
            stamps: Number(data.stamps || 0),
            totalStamps: Number(data.totalStamps || 0),
            coins: Number(data.coins || 0),
            totalWins: Number(data.totalWins || 0),
            lastPurchaseAmount:
              typeof data.lastPurchaseAmount === 'number'
                ? data.lastPurchaseAmount
                : undefined,
            lastPurchaseNote: data.lastPurchaseNote
              ? String(data.lastPurchaseNote)
              : undefined,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          });
        } else {
          setCard(null);
        }
        setLoadingCard(false);
      },
      (err) => {
        setLoadingCard(false);
        handleFirestoreError(err, OperationType.GET, `loyaltyCards/${handleKey}`);
      }
    );

    return unsub;
  }, [handleKey, tgProfile?.username]);

  useEffect(() => {
    if (!handleKey) {
      setWins([]);
      setLoadingWins(false);
      return;
    }

    setLoadingWins(true);
    const q = query(
      collection(db, 'clawWins'),
      where('handleKey', '==', handleKey),
      limit(30)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ClawWin[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              handleKey: String(data.handleKey || ''),
              buyerUsername: String(data.buyerUsername || ''),
              displayName: data.displayName ? String(data.displayName) : undefined,
              toyKind: data.toyKind,
              prizeLabel: String(data.prizeLabel || ''),
              claimCode: String(data.claimCode || ''),
              claimStatus: data.claimStatus === 'claimed' ? 'claimed' : 'unclaimed',
              createdAt: data.createdAt,
              updatedAt: data.updatedAt,
            } as ClawWin;
          })
          .sort((a, b) => getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt));

        setWins(list);
        setLoadingWins(false);
      },
      (err) => {
        setLoadingWins(false);
        handleFirestoreError(err, OperationType.LIST, 'clawWins');
      }
    );

    return unsub;
  }, [handleKey]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const parsed = normalizeBuyerHandle(manualInput);
    if (!parsed) {
      setManualError('Format @username tidak valid (contoh: @namakamu).');
      return;
    }
    saveManualBuyerHandle(parsed.username);
    onUpdateManualProfile({
      displayName: parsed.username,
      username: parsed.username,
      handleKey: parsed.handleKey,
      isTelegram: false,
    });
  };

  const handleClearManual = () => {
    saveManualBuyerHandle('');
    setManualInput('');
    onUpdateManualProfile(null);
  };

  const currentStamps = Math.max(0, Math.min(STAMPS_PER_COIN - 1, card?.stamps ?? 0));
  const currentCoins = card?.coins ?? 0;
  const totalStamps = card?.totalStamps ?? 0;
  const stampsRemaining = STAMPS_PER_COIN - currentStamps;

  const styledDisplayName = tgProfile
    ? resolveBuyerDisplayName(tgProfile.displayName, profileStyle)
    : '';

  return (
    <section className="flex flex-col items-center py-4 sm:py-6 space-y-6 max-w-4xl mx-auto w-full pb-12">
      {/* Header */}
      <div className="text-center space-y-1">
        <h2
          className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white"
          style={{
            WebkitTextStroke: '2px #2c4a12',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 22px rgba(0,0,0,0.48)',
          }}
        >
          LOYALTY &amp; MESIN CAPIT
        </h2>
        <p className="text-xs sm:text-sm text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
          Min. belanja {formatRupiah(MIN_STAMP_PURCHASE_RP)} = 1 stamp · {STAMPS_PER_COIN} stamp = 1 koin capit
        </p>
      </div>

      {/* Buyer Profile Banner */}
      <div className="w-full max-w-xl glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
        {tgProfile ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={onOpenEditProfile}
                aria-label="Ubah bingkai foto profil"
                title="Klik untuk edit profil & bingkai"
                className="relative shrink-0 cursor-pointer transition-transform active:scale-95"
              >
                <EmbroideredAvatar
                  photoUrl={tgProfile.photoUrl}
                  label={styledDisplayName}
                  frame={profileStyle.avatarFrame}
                  size="md"
                />
                <span className="absolute -bottom-0.5 -right-0.5 z-20 w-6 h-6 rounded-full bg-[#7aa442] border-2 border-white flex items-center justify-center text-white shadow-md">
                  <Pencil className="w-3 h-3" />
                </span>
              </button>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <CustomNameFrame name={styledDisplayName} style={profileStyle} />
                  {tgProfile.isTelegram && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#7aa442] border border-white/35 text-[10px] font-bold text-white">
                      <UserCheck className="w-3 h-3" />
                      Telegram
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono-num text-[#f3ffd8] font-semibold truncate">
                  {tgProfile.username}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#7aa442] hover:bg-[#89b54e] border border-white/35 text-xs font-bold text-white shadow-sm cursor-pointer transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profil</span>
              </button>
              {!tgProfile.isTelegram && (
                <button
                  type="button"
                  onClick={handleClearManual}
                  className="px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
                >
                  Ganti Akun
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-3">
            <div className="flex items-start gap-2.5 text-white">
              <UserCircle2 className="w-6 h-6 text-[#d8ff9f] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm leading-snug">
                <p className="font-bold">Cek Kartu Loyalty Kamu</p>
                <p className="text-white/90 text-xs mt-0.5">
                  Jika dibuka dari Telegram Mini App, nama &amp; @username terisi otomatis. Di browser biasa, masukkan @username Telegram kamu di bawah:
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="@username telegram kamu"
                className="flex-1 rounded-full bg-black/30 border border-white/35 px-4 py-2.5 text-sm text-white placeholder-white/75 focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-full bg-[#7aa442] hover:bg-[#89b54e] text-white font-bold text-sm cursor-pointer shrink-0"
              >
                Buka Kartu
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-white/85">
                Mau atur bingkai foto &amp; nama duluan?
              </span>
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] font-bold text-white cursor-pointer shrink-0 transition-colors"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit Profil</span>
              </button>
            </div>
            {manualError && (
              <p className="text-xs text-rose-100 bg-rose-950/70 border border-rose-300/40 rounded-xl px-3 py-2">
                {manualError}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Stamp Card & Coin Balance (when profile available) */}
      {tgProfile && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Loyalty Stamp Card + Won Prizes */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-[2rem] bg-gradient-to-br from-[#fffdf7] via-[#f7f2e4] to-[#e9f4d8] border-4 border-[#3a5a18] shadow-[0_20px_50px_rgba(0,0,0,0.4)] p-5 sm:p-6 text-[#1f330a] space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#567d28]">
                    Kartu Stamp @kerocoo
                  </span>
                  <h3 className="font-display-serif text-2xl font-bold text-[#1d310a]">
                    {currentStamps} / {STAMPS_PER_COIN} Stamp
                  </h3>
                </div>

                <div className="rounded-2xl bg-[#3a5a18] text-white px-3.5 py-2 text-center shadow-sm shrink-0">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-[#e4f9b5]">
                    <Coins className="w-3.5 h-3.5 text-[#fde047]" />
                    <span>Koin</span>
                  </div>
                  <p className="font-mono-num text-2xl font-extrabold leading-tight text-[#fef08a]">
                    {currentCoins}
                  </p>
                </div>
              </div>

              {/* 7 Stamp Slots */}
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5 py-2">
                {Array.from({ length: STAMPS_PER_COIN }).map((_, index) => {
                  const isFilled = index < currentStamps;
                  const isRewardSlot = index === STAMPS_PER_COIN - 1;
                  return (
                    <div
                      key={index}
                      className={`aspect-square rounded-full flex flex-col items-center justify-center border-2 transition-all ${
                        isFilled
                          ? 'bg-gradient-to-b from-[#82b046] to-[#567d28] border-[#2c4a12] text-white shadow-md scale-[1.03]'
                          : isRewardSlot
                            ? 'bg-[#fef3c7] border-dashed border-[#d97706] text-[#b45309]'
                            : 'bg-white/85 border-dashed border-[#7aa442]/60 text-[#7aa442]'
                      }`}
                    >
                      {isFilled ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : isRewardSlot ? (
                        <Gift className="w-5 h-5" />
                      ) : (
                        <Stamp className="w-4 h-4 opacity-70" />
                      )}
                      <span className="text-[9px] font-extrabold leading-none mt-0.5 tabular-nums">
                        {isRewardSlot ? 'KOIN' : index + 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Status note */}
              <div className="rounded-2xl bg-white/80 border border-[#7aa442]/30 px-3.5 py-2.5 text-xs leading-relaxed text-[#243b0d] space-y-1">
                {loadingCard ? (
                  <p className="font-medium">Memuat kartu loyalty kamu...</p>
                ) : currentCoins > 0 ? (
                  <p className="font-bold text-[#36510b] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#d97706] shrink-0" />
                    <span>
                      Yeay! Kamu punya <strong>{currentCoins} koin</strong> siap dipakai di Mesin Capit!
                    </span>
                  </p>
                ) : (
                  <p>
                    Kurang <strong>{stampsRemaining} stamp</strong> lagi untuk dapat 1 koin mesin capit gratis.
                  </p>
                )}
                <p className="text-[11px] text-[#456322]">
                  Total stamp terkumpul: <strong className="font-mono-num">{totalStamps}</strong> · Owner akan memasukkan @username kamu setiap transaksi min. {formatRupiah(MIN_STAMP_PURCHASE_RP)}.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  machineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
                className="w-full min-h-[44px] rounded-full bg-[#5e852d] hover:bg-[#4f7225] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer lg:hidden"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {currentCoins > 0 ? 'Main Mesin Capit Sekarang' : 'Lihat Mesin Capit'}
                </span>
              </button>
            </div>

            {/* Buyer's Won Prizes History */}
            <div className="glass-panel rounded-3xl p-5 space-y-3 text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#fef08a]" />
                  <h3 className="text-base font-bold">Riwayat Hadiah Kamu</h3>
                </div>
                <span className="text-xs font-mono-num text-[#f3ffd8]">
                  {wins.length} hadiah
                </span>
              </div>

              {loadingWins ? (
                <p className="text-xs text-white/85 py-3 text-center">
                  Memuat riwayat hadiah...
                </p>
              ) : wins.length === 0 ? (
                <p className="text-xs text-white/90 py-3 text-center leading-relaxed">
                  Belum ada hadiah dari mesin capit. Kumpulkan 7 stamp untuk mendapatkan koin pertama kamu!
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {wins.map((win) => {
                    const buyerPrizeLabel = formatClawPrizeLabelForBuyer(win.prizeLabel);
                    const msg = `Halo owner @duckLingy! Saya ${win.buyerUsername} mau klaim hadiah Mesin Capit:\n🎁 Hadiah: ${buyerPrizeLabel}\n🔑 Kode Klaim: ${win.claimCode}`;
                    return (
                      <div
                        key={win.id}
                        className="rounded-2xl bg-black/25 border border-white/20 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-white/90 flex items-center justify-center shrink-0">
                            <PlushieToySvg kind={win.toyKind} className="w-9 h-9" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">
                              {buyerPrizeLabel}
                            </p>
                            <p className="text-[11px] font-mono-num text-[#f3ffd8]">
                              {win.claimCode} · {formatWinDate(win.createdAt)}
                            </p>
                          </div>
                        </div>

                        {win.claimStatus === 'claimed' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-600/85 border border-emerald-200/40 text-[10px] font-bold text-white shrink-0">
                            Sudah Diklaim
                          </span>
                        ) : (
                          <a
                            href={buildTelegramClaimUrl(ownerTelegramUrl, msg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#7aa442] hover:bg-[#89b54e] text-[11px] font-bold text-white shrink-0 transition-colors"
                          >
                            <span>Klaim</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Cute Claw Machine Game */}
          <div ref={machineRef} className="lg:col-span-6">
            <ClawMachineGame
              profile={tgProfile}
              card={card}
              ownerTelegramUrl={ownerTelegramUrl}
            />
          </div>
        </div>
      )}

    </section>
  );
}
