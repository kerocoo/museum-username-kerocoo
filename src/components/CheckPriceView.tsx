import React, { useMemo, useState } from 'react';
import { AlertCircle, Search, Sparkles, Tag, X } from 'lucide-react';
import {
  formatUsernamePrice,
  isPremiumPricedUsername,
  type UsernameItem,
} from '../types';

interface CheckPriceViewProps {
  usernames: UsernameItem[];
  loading: boolean;
  onSelectUsername: (item: UsernameItem) => void;
}

interface ParsedQueryToken {
  display: string;
  lookupKey: string;
  rawLower: string;
}

function parseCheckPriceInput(raw: string): ParsedQueryToken[] {
  const parts = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const tokens: ParsedQueryToken[] = [];

  for (const part of parts) {
    const cleaned = part.replace(/^@+/, '');
    if (!cleaned) continue;
    const normalized = `@${cleaned}`;
    const lookupKey = normalized.toLowerCase();
    if (seen.has(lookupKey)) continue;
    seen.add(lookupKey);
    tokens.push({
      display: normalized,
      lookupKey,
      rawLower: cleaned.toLowerCase(),
    });
  }

  return tokens;
}

export function CheckPriceView({
  usernames,
  loading,
  onSelectUsername,
}: CheckPriceViewProps) {
  const [queryText, setQueryText] = useState('');

  const byHandle = useMemo(() => {
    const map = new Map<string, UsernameItem>();
    for (const item of usernames) {
      const key = item.username.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, item);
      }
    }
    return map;
  }, [usernames]);

  const queryTokens = useMemo(
    () => parseCheckPriceInput(queryText),
    [queryText]
  );

  const { matchedResults, missingTokens, partialSuggestions } = useMemo(() => {
    const matched: Array<{ query: string; item: UsernameItem }> = [];
    const missing: ParsedQueryToken[] = [];

    for (const token of queryTokens) {
      const found = byHandle.get(token.lookupKey);
      if (found) {
        matched.push({ query: token.display, item: found });
      } else {
        missing.push(token);
      }
    }

    // If user typed a single token that has no exact match yet, offer live partial matches
    let suggestions: UsernameItem[] = [];
    if (queryTokens.length === 1 && matched.length === 0) {
      const needle = queryTokens[0].rawLower;
      if (needle.length >= 2) {
        suggestions = usernames
          .filter((u) => u.username.toLowerCase().includes(needle))
          .slice(0, 8);
      }
    }

    return {
      matchedResults: matched,
      missingTokens: missing,
      partialSuggestions: suggestions,
    };
  }, [queryTokens, byHandle, usernames]);

  const renderPriceText = (item: UsernameItem) => {
    if (item.status === 'sold') {
      return 'unknown price';
    }
    if (item.status === 'booked') {
      return 'Booked (harga tidak ditampilkan)';
    }
    return formatUsernamePrice(item);
  };

  return (
    <section className="flex flex-col items-center py-4 sm:py-8 space-y-6 max-w-3xl mx-auto w-full">
      <div className="glass-pill px-8 py-3 rounded-full text-center">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
          cek price
        </h2>
        <p className="text-xs font-bold text-[#f3ffd8] tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
          Cari 1 atau banyak @username sekaligus
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-5 sm:p-6 w-full space-y-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="buyer-check-price-input"
            className="text-xs sm:text-sm font-bold text-white flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-[#d8ff9f]" />
            <span>Masukkan @username yang ingin dicek</span>
          </label>
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Bersihkan</span>
            </button>
          )}
        </div>

        <textarea
          id="buyer-check-price-input"
          rows={4}
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={
            'Contoh spasi: @username1 @username2\nAtau enter per baris:\n@username1\n@username2'
          }
          className="w-full rounded-2xl bg-black/30 border border-white/30 px-4 py-3 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white leading-relaxed"
        />

        <p className="text-[11px] sm:text-xs text-white/85 leading-snug">
          Bisa ketik banyak sekaligus dipisah spasi atau enter. Tap hasil di bawah untuk melihat detail foto, keterangan, dan link order.
        </p>
      </div>

      {loading ? (
        <div className="glass-panel rounded-3xl px-8 py-8 text-center text-white text-sm w-full">
          Memuat data username...
        </div>
      ) : queryTokens.length === 0 ? null : (
        <div className="w-full space-y-4">
          {/* Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs sm:text-sm font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] tabular-nums">
              Ditemukan {matchedResults.length} dari {queryTokens.length} username
            </p>
            {missingTokens.length > 0 && (
              <span className="text-xs font-semibold text-amber-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] tabular-nums">
                {missingTokens.length} tidak ada di katalog
              </span>
            )}
          </div>

          {/* Exact Matches */}
          {matchedResults.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchedResults.map(({ item }) => {
                const isPremium = isPremiumPricedUsername(item);
                const isHiddenPrice =
                  item.status === 'sold' || item.status === 'booked';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectUsername(item)}
                    className={`glass-panel rounded-2xl p-4 text-left flex items-center justify-between gap-3 hover:bg-black/45 transition-transform active:scale-[0.99] cursor-pointer border ${
                      isPremium ? 'border-[#ffe885]/70' : 'border-white/25'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5">
                        {isPremium && (
                          <Sparkles className="w-3.5 h-3.5 text-[#fff6c2] shrink-0" />
                        )}
                        <span
                          className={`font-extrabold text-base sm:text-lg text-white truncate ${
                            item.status === 'sold' ? 'line-through opacity-80' : ''
                          }`}
                        >
                          {item.username}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#729642]/85 border border-white/25 text-white">
                          <Tag className="w-3 h-3" />
                          <span>{item.category}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border ${
                            item.status === 'available to buy'
                              ? 'bg-emerald-950/60 border-emerald-300/40 text-emerald-100'
                              : item.status === 'booked'
                                ? 'bg-amber-950/60 border-amber-300/40 text-amber-100'
                                : 'bg-rose-950/60 border-rose-300/40 text-rose-100'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <p
                        className={`text-sm sm:text-base font-extrabold ${
                          isHiddenPrice
                            ? 'text-[#fff7d1] italic text-xs sm:text-sm'
                            : item.askOwnerPrice
                              ? 'text-[#f3ffd8] italic'
                              : 'text-white font-mono-num'
                        }`}
                      >
                        {renderPriceText(item)}
                      </p>
                      <p className="text-[10px] font-semibold text-white/80">
                        Tap untuk detail
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Partial Suggestions (for single-username partial search) */}
          {partialSuggestions.length > 0 && (
            <div className="glass-panel rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#f3ffd8]">
                Hasil yang mirip dengan &ldquo;{queryTokens[0].display}&rdquo;:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {partialSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectUsername(item)}
                    className="rounded-xl bg-black/30 hover:bg-black/45 border border-white/20 px-3.5 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-white truncate">
                        {item.username}
                      </p>
                      <p className="text-[11px] text-white/85">
                        {item.category} · {item.status}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold font-mono-num text-[#f3ffd8] shrink-0">
                      {item.status === 'sold'
                        ? 'unknown price'
                        : item.status === 'booked'
                          ? 'Booked'
                          : formatUsernamePrice(item)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Not Found Tokens */}
          {missingTokens.length > 0 && partialSuggestions.length === 0 && (
            <div className="glass-panel rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Tidak ditemukan di katalog:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {missingTokens.map((t) => (
                  <span
                    key={t.lookupKey}
                    className="px-2.5 py-1 rounded-full bg-black/35 border border-white/20 text-xs font-semibold text-white/90"
                  >
                    {t.display}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
