import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Check,
  Coins,
  Gift,
  Plus,
  Search,
  Stamp,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  type ClawWin,
  formatRupiah,
  type LoyaltyCard,
  MAX_LOYALTY_NOTE_LEN,
  MIN_STAMP_PURCHASE_RP,
  STAMPS_PER_COIN,
} from '../types';
import { normalizeBuyerHandle } from '../utils/telegram';
import { PlushieToySvg } from './PlushieToySvg';

interface OwnerLoyaltyTabProps {
  onFlashSuccess: (msg: string) => void;
  onError: (msg: string | null) => void;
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

function formatShortDate(val: unknown): string {
  const ms = getCreatedAtMillis(val);
  if (!ms) return 'Baru saja';
  return new Date(ms).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function OwnerLoyaltyTab({
  onFlashSuccess,
  onError,
}: OwnerLoyaltyTabProps) {
  const [cards, setCards] = useState<LoyaltyCard[]>([]);
  const [wins, setWins] = useState<ClawWin[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loadingWins, setLoadingWins] = useState(true);

  const [buyerInput, setBuyerInput] = useState('');
  const [amountInput, setAmountInput] = useState(String(MIN_STAMP_PURCHASE_RP));
  const [noteInput, setNoteInput] = useState('');
  const [coinTargetInput, setCoinTargetInput] = useState('@ducklingy');
  const [coinAmountInput, setCoinAmountInput] = useState('10');
  const [busy, setBusy] = useState(false);

  const [buyerSearch, setBuyerSearch] = useState('');
  const [claimFilter, setClaimFilter] = useState<'all' | 'unclaimed' | 'claimed'>('all');

  useEffect(() => {
    const q = query(collection(db, 'loyaltyCards'), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: LoyaltyCard[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              handleKey: String(data.handleKey || d.id),
              buyerUsername: String(data.buyerUsername || `@${d.id}`),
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
            };
          })
          .sort((a, b) => getCreatedAtMillis(b.updatedAt) - getCreatedAtMillis(a.updatedAt));
        setCards(list);
        setLoadingCards(false);
      },
      (err) => {
        setLoadingCards(false);
        handleFirestoreError(err, OperationType.LIST, 'loyaltyCards');
      }
    );
    return unsub;
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'clawWins'), limit(150));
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
  }, []);

  const cardsByHandleKey = useMemo(() => {
    const map = new Map<string, LoyaltyCard>();
    for (const c of cards) {
      map.set(c.handleKey, c);
    }
    return map;
  }, [cards]);

  const awardStamp = async (
    rawHandle: string,
    purchaseAmount: number,
    note?: string
  ) => {
    onError(null);
    const parsed = normalizeBuyerHandle(rawHandle);
    if (!parsed) {
      onError('Format @username buyer tidak valid (contoh: @pembeli).');
      return false;
    }

    if (!Number.isFinite(purchaseAmount) || purchaseAmount < MIN_STAMP_PURCHASE_RP) {
      onError(
        `Nominal pembelian minimal ${formatRupiah(MIN_STAMP_PURCHASE_RP)} untuk mendapatkan 1 stamp.`
      );
      return false;
    }

    const existing = cardsByHandleKey.get(parsed.handleKey);
    const cleanNote = (note || '').trim().slice(0, MAX_LOYALTY_NOTE_LEN);

    setBusy(true);
    try {
      const ref = doc(db, 'loyaltyCards', parsed.handleKey);
      if (existing) {
        const rawNextStamps = existing.stamps + 1;
        const coinsEarned = Math.floor(rawNextStamps / STAMPS_PER_COIN);
        const nextStamps = rawNextStamps % STAMPS_PER_COIN;
        const nextCoins = existing.coins + coinsEarned;

        await updateDoc(ref, {
          buyerUsername: parsed.username,
          ...(existing.displayName ? { displayName: existing.displayName } : {}),
          stamps: nextStamps,
          totalStamps: existing.totalStamps + 1,
          coins: nextCoins,
          totalWins: existing.totalWins,
          lastPurchaseAmount: Math.round(purchaseAmount),
          ...(cleanNote
            ? { lastPurchaseNote: cleanNote }
            : existing.lastPurchaseNote
              ? { lastPurchaseNote: existing.lastPurchaseNote }
              : {}),
          updatedAt: serverTimestamp(),
        });

        if (coinsEarned > 0) {
          onFlashSuccess(
            `${parsed.username} mencapai 7 stamp! Otomatis mendapat +${coinsEarned} koin mesin capit (total koin: ${nextCoins}).`
          );
        } else {
          onFlashSuccess(
            `+1 stamp untuk ${parsed.username} (sekarang ${nextStamps}/${STAMPS_PER_COIN} stamp).`
          );
        }
      } else {
        await setDoc(ref, {
          handleKey: parsed.handleKey,
          buyerUsername: parsed.username,
          stamps: 1,
          totalStamps: 1,
          coins: 0,
          totalWins: 0,
          lastPurchaseAmount: Math.round(purchaseAmount),
          ...(cleanNote ? { lastPurchaseNote: cleanNote } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onFlashSuccess(
          `Kartu loyalty dibuat! +1 stamp pertama untuk ${parsed.username} (1/${STAMPS_PER_COIN}).`
        );
      }
      return true;
    } catch (err) {
      handleFirestoreError(
        err,
        existing ? OperationType.UPDATE : OperationType.CREATE,
        `loyaltyCards/${parsed.handleKey}`
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitStampForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^0-9]/g, ''));
    const ok = await awardStamp(buyerInput, numericAmount, noteInput);
    if (ok) {
      setBuyerInput('');
      setNoteInput('');
      setAmountInput(String(MIN_STAMP_PURCHASE_RP));
    }
  };

  const grantCoins = async (rawHandle: string, coinsToAdd: number, note?: string) => {
    onError(null);
    const parsed = normalizeBuyerHandle(rawHandle);
    if (!parsed) {
      onError('Format @username tidak valid (contoh: @ducklingy).');
      return false;
    }
    const safeAdd = Math.round(coinsToAdd);
    if (!Number.isFinite(safeAdd) || safeAdd < 1 || safeAdd > 100) {
      onError('Jumlah koin harus antara 1 sampai 100.');
      return false;
    }

    const existing = cardsByHandleKey.get(parsed.handleKey);
    const cleanNote = (note || '').trim().slice(0, MAX_LOYALTY_NOTE_LEN);

    setBusy(true);
    try {
      const ref = doc(db, 'loyaltyCards', parsed.handleKey);
      if (existing) {
        const nextCoins = existing.coins + safeAdd;
        await updateDoc(ref, {
          buyerUsername: existing.buyerUsername || parsed.username,
          ...(existing.displayName ? { displayName: existing.displayName } : {}),
          stamps: existing.stamps,
          totalStamps: existing.totalStamps,
          coins: nextCoins,
          totalWins: existing.totalWins,
          ...(existing.lastPurchaseAmount !== undefined
            ? { lastPurchaseAmount: existing.lastPurchaseAmount }
            : {}),
          ...(cleanNote
            ? { lastPurchaseNote: cleanNote }
            : existing.lastPurchaseNote
              ? { lastPurchaseNote: existing.lastPurchaseNote }
              : {}),
          updatedAt: serverTimestamp(),
        });
        onFlashSuccess(
          `+${safeAdd} koin ditambahkan ke ${parsed.username} (total koin: ${nextCoins}).`
        );
      } else {
        await setDoc(ref, {
          handleKey: parsed.handleKey,
          buyerUsername: parsed.username,
          stamps: 0,
          totalStamps: 0,
          coins: safeAdd,
          totalWins: 0,
          ...(cleanNote ? { lastPurchaseNote: cleanNote } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onFlashSuccess(
          `Kartu ${parsed.username} dibuat dengan ${safeAdd} koin siap pakai untuk mesin capit!`
        );
      }
      return true;
    } catch (err) {
      handleFirestoreError(
        err,
        existing ? OperationType.UPDATE : OperationType.CREATE,
        `loyaltyCards/${parsed.handleKey}`
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitCoinForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericCoins = Number(coinAmountInput.replace(/[^0-9]/g, ''));
    await grantCoins(coinTargetInput, numericCoins, 'Bonus / tester koin capit');
  };

  const handleAddBonusCoin = async (card: LoyaltyCard) => {
    await grantCoins(card.buyerUsername, 1);
  };

  const handleToggleClaim = async (win: ClawWin) => {
    onError(null);
    const nextStatus = win.claimStatus === 'claimed' ? 'unclaimed' : 'claimed';
    setBusy(true);
    try {
      await updateDoc(doc(db, 'clawWins', win.id), {
        handleKey: win.handleKey,
        buyerUsername: win.buyerUsername,
        ...(win.displayName ? { displayName: win.displayName } : {}),
        toyKind: win.toyKind,
        prizeLabel: win.prizeLabel,
        claimCode: win.claimCode,
        claimStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      onFlashSuccess(
        nextStatus === 'claimed'
          ? `Hadiah "${win.prizeLabel}" milik ${win.buyerUsername} ditandai sudah diklaim.`
          : `Status klaim hadiah ${win.buyerUsername} dikembalikan ke belum diklaim.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `clawWins/${win.id}`);
    } finally {
      setBusy(false);
    }
  };

  const filteredCards = useMemo(() => {
    const q = buyerSearch.trim().toLowerCase().replace(/^@+/, '');
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.handleKey.includes(q) ||
        c.buyerUsername.toLowerCase().includes(q) ||
        (c.displayName || '').toLowerCase().includes(q)
    );
  }, [cards, buyerSearch]);

  const filteredWins = useMemo(() => {
    if (claimFilter === 'all') return wins;
    return wins.filter((w) => w.claimStatus === claimFilter);
  }, [wins, claimFilter]);

  const unclaimedCount = useMemo(
    () => wins.filter((w) => w.claimStatus === 'unclaimed').length,
    [wins]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
        {/* Form Tambah Stamp Buyer */}
        <form
          onSubmit={handleSubmitStampForm}
          className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Stamp className="w-5 h-5 text-[#d8ff9f]" />
              <span>Beri Stamp ke Buyer</span>
            </h3>
            <p className="text-xs text-white/90 mt-1 leading-relaxed">
              Setiap pembelian minimal <strong>{formatRupiah(MIN_STAMP_PURCHASE_RP)}</strong> mendapat 1 stamp. Setiap <strong>{STAMPS_PER_COIN} stamp</strong> otomatis berubah menjadi <strong>1 koin</strong> mesin capit!
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-white">
              @username Telegram Buyer (Wajib)
            </label>
            <input
              type="text"
              required
              value={buyerInput}
              onChange={(e) => setBuyerInput(e.target.value)}
              placeholder="@namabuyer"
              className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-white">
              Nominal Pembelian (min. Rp 20.000)
            </label>
            <input
              type="number"
              required
              min={MIN_STAMP_PURCHASE_RP}
              step={1000}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white font-mono-num focus:outline-none focus:border-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-white">
              Catatan Transaksi (Opsional)
            </label>
            <input
              type="text"
              maxLength={MAX_LOYALTY_NOTE_LEN}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="misal: beli @velour"
              className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[46px] rounded-full bg-[#729642] hover:bg-[#82aa4c] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{busy ? 'Memproses...' : 'Tambah +1 Stamp Buyer'}</span>
          </button>
        </form>

        {/* Form Beri Koin Manual / Tester Owner */}
        <form
          onSubmit={handleSubmitCoinForm}
          className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3.5"
        >
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#fef08a]" />
              <span>Beri Koin Manual / Tester</span>
            </h3>
            <p className="text-xs text-white/85 mt-0.5 leading-relaxed">
              Tambahkan koin mesin capit langsung ke @username (cocok untuk tester owner atau bonus event).
            </p>
          </div>

          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-8 space-y-1">
              <label className="block text-[11px] font-semibold text-white">
                @username
              </label>
              <input
                type="text"
                required
                value={coinTargetInput}
                onChange={(e) => setCoinTargetInput(e.target.value)}
                placeholder="@ducklingy"
                className="w-full rounded-xl bg-white/10 border border-white/25 px-3 py-2 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
              />
            </div>
            <div className="col-span-4 space-y-1">
              <label className="block text-[11px] font-semibold text-white">
                Koin
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={coinAmountInput}
                onChange={(e) => setCoinAmountInput(e.target.value)}
                className="w-full rounded-xl bg-white/10 border border-white/25 px-3 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div className="space-y-2 pt-0.5">
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[42px] rounded-full bg-amber-600/90 hover:bg-amber-500 disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
            >
              <Coins className="w-4 h-4" />
              <span>{busy ? 'Memproses...' : 'Kirim Koin ke Akun'}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => grantCoins('@ducklingy', 10, 'Koin tester owner')}
              className="w-full min-h-[38px] rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-60 border border-white/25 text-[#fef08a] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>+10 Koin Tester ke @ducklingy</span>
            </button>
          </div>
        </form>
        </div>

        {/* Daftar Buyer Loyalty */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-white">
              Daftar Kartu Loyalty ({cards.length})
            </h3>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-white/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={buyerSearch}
              onChange={(e) => setBuyerSearch(e.target.value)}
              placeholder="Cari @username buyer..."
              className="w-full rounded-xl bg-black/25 border border-white/25 pl-10 pr-9 py-2 text-xs sm:text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
            />
            {buyerSearch && (
              <button
                type="button"
                onClick={() => setBuyerSearch('')}
                aria-label="Hapus pencarian buyer"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loadingCards ? (
            <p className="text-sm text-white/90 py-6 text-center">
              Memuat daftar kartu loyalty...
            </p>
          ) : filteredCards.length === 0 ? (
            <p className="text-sm text-white/90 py-6 text-center">
              {buyerSearch.trim()
                ? 'Tidak ada buyer yang cocok.'
                : 'Belum ada buyer terdaftar. Tambahkan stamp pertama lewat form di samping!'}
            </p>
          ) : (
            <div className="divide-y divide-white/15 max-h-[420px] overflow-y-auto pr-1">
              {filteredCards.map((card) => (
                <div
                  key={card.handleKey}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white text-sm sm:text-base truncate">
                      {card.buyerUsername}
                      {card.displayName && card.displayName !== card.buyerUsername && (
                        <span className="text-xs font-medium text-white/80 ml-1.5">
                          ({card.displayName})
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-mono-num text-[#f3ffd8] mt-0.5">
                      Stamp: <strong>{card.stamps}/{STAMPS_PER_COIN}</strong> · Koin:{' '}
                      <strong className="text-[#fef08a]">{card.coins}</strong> · Total: {card.totalStamps}
                    </p>
                    {card.lastPurchaseNote && (
                      <p className="text-[11px] text-white/80 truncate mt-0.5">
                        Terakhir: {card.lastPurchaseNote}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        awardStamp(card.buyerUsername, MIN_STAMP_PURCHASE_RP, card.lastPurchaseNote)
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#729642] hover:bg-[#82aa4c] disabled:opacity-50 text-[11px] font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Stamp className="w-3 h-3" />
                      <span>+1 Stamp</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleAddBonusCoin(card)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-600/80 hover:bg-amber-500/90 disabled:opacity-50 text-[11px] font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>+1 Koin</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Daftar Klaim Hadiah Mesin Capit */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#fef08a]" />
            <h3 className="text-lg font-bold text-white">
              Log Hadiah Mesin Capit ({wins.length})
            </h3>
            {unclaimedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-extrabold">
                {unclaimedCount} belum diklaim
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'unclaimed', 'claimed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setClaimFilter(status)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  claimFilter === status
                    ? 'bg-[#729642] text-white border border-white/40'
                    : 'bg-white/10 hover:bg-white/20 text-white/90'
                }`}
              >
                {status === 'all'
                  ? 'Semua'
                  : status === 'unclaimed'
                    ? 'Belum Diklaim'
                    : 'Sudah Diklaim'}
              </button>
            ))}
          </div>
        </div>

        {loadingWins ? (
          <p className="text-sm text-white/90 py-6 text-center">
            Memuat log hadiah mesin capit...
          </p>
        ) : filteredWins.length === 0 ? (
          <p className="text-sm text-white/90 py-6 text-center">
            Belum ada hadiah pada filter ini.
          </p>
        ) : (
          <div className="divide-y divide-white/15 max-h-[420px] overflow-y-auto pr-1">
            {filteredWins.map((win) => (
              <div
                key={win.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/90 flex items-center justify-center shrink-0">
                    <PlushieToySvg kind={win.toyKind} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-sm truncate">
                      {win.prizeLabel}
                    </p>
                    <p className="text-xs text-[#f3ffd8] font-mono-num">
                      {win.buyerUsername} · {win.claimCode} · {formatShortDate(win.createdAt)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleClaim(win)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 ${
                    win.claimStatus === 'claimed'
                      ? 'bg-emerald-600/85 hover:bg-emerald-600 text-white border border-emerald-200/40'
                      : 'bg-amber-400 hover:bg-amber-300 text-amber-950'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {win.claimStatus === 'claimed'
                      ? 'Sudah Diklaim'
                      : 'Tandai Diklaim'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
