import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  AVATAR_FRAME_OPTIONS,
  type BuyerProfileStyle,
  DEFAULT_BUYER_PROFILE_STYLE,
  MAX_CUSTOM_NAME_LEN,
  NAME_BORDER_STYLE_OPTIONS,
  NAME_FRAME_PRESETS,
  NAME_ICON_OPTIONS,
  NAME_PALETTES,
  type NamePaletteId,
  resolveBuyerDisplayName,
} from '../utils/buyerProfileStyle';
import { type BuyerTelegramProfile } from '../utils/telegram';
import { playCuteSound } from '../utils/sound';
import { CustomNameFrame, EmbroideredAvatar } from './FramedBuyerIdentity';

interface EditBuyerProfileModalProps {
  open: boolean;
  tgProfile: BuyerTelegramProfile;
  currentStyle: BuyerProfileStyle;
  onSave: (nextStyle: BuyerProfileStyle) => void;
  onClose: () => void;
}

export function EditBuyerProfileModal({
  open,
  tgProfile,
  currentStyle,
  onSave,
  onClose,
}: EditBuyerProfileModalProps) {
  const [draft, setDraft] = useState<BuyerProfileStyle>(currentStyle);
  const [activeTab, setActiveTab] = useState<'avatar' | 'name'>('avatar');

  useEffect(() => {
    if (open) {
      setDraft(currentStyle);
    }
  }, [open, currentStyle]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const previewName = resolveBuyerDisplayName(tgProfile.displayName, draft);

  const handleSave = () => {
    onSave({
      ...draft,
      customName: draft.customName.trim().slice(0, MAX_CUSTOM_NAME_LEN),
    });
    playCuteSound('chime');
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] flex flex-col rounded-[2rem] bg-gradient-to-b from-[#fffdf7] via-[#f9f4ea] to-[#eef6e3] border-4 border-[#3a5a18] shadow-[0_24px_70px_rgba(0,0,0,0.55)] overflow-hidden text-[#1f330a]"
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 bg-[#6f923e] border-b-2 border-[#3a5a18] flex items-center justify-between gap-2 text-white shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#fef08a]" />
            <h3
              id="edit-profile-modal-title"
              className="font-display-serif text-lg font-bold tracking-wide"
            >
              Edit Profil &amp; Bingkai
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor profil"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Preview Stage */}
        <div className="px-5 py-4 bg-gradient-to-b from-[#eef8e0] to-[#fffdf7] border-b border-[#3a5a18]/15 flex items-center gap-4 shrink-0">
          <EmbroideredAvatar
            photoUrl={tgProfile.photoUrl}
            label={previewName}
            frame={draft.avatarFrame}
            size="lg"
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#557e23]">
              Pratinjau Profil Kamu
            </p>
            <div className="max-w-full">
              <CustomNameFrame name={previewName} style={draft} />
            </div>
            <p className="text-xs font-mono-num font-semibold text-[#476a1d] truncate">
              {tgProfile.username}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 pb-1 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#3a5a18]/10 border border-[#3a5a18]/15">
            <button
              type="button"
              onClick={() => setActiveTab('avatar')}
              className={`min-h-[38px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'avatar'
                  ? 'bg-[#6f923e] text-white shadow-sm'
                  : 'text-[#36510b] hover:bg-white/60'
              }`}
            >
              Bingkai Foto Bordir
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('name')}
              className={`min-h-[38px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'name'
                  ? 'bg-[#6f923e] text-white shadow-sm'
                  : 'text-[#36510b] hover:bg-white/60'
              }`}
            >
              Kastem Bingkai Nama
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-4">
          {activeTab === 'avatar' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-1">
              {AVATAR_FRAME_OPTIONS.map((opt) => {
                const isSelected = draft.avatarFrame === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, avatarFrame: opt.id }));
                      playCuteSound('pop');
                    }}
                    className={`rounded-2xl px-2 pt-4 pb-3 flex flex-col items-center gap-2 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#eef8e0] border-[#4d7c0f] shadow-md scale-[1.02]'
                        : 'bg-white/85 hover:bg-white border-[#3a5a18]/15'
                    }`}
                  >
                    <EmbroideredAvatar
                      photoUrl={tgProfile.photoUrl}
                      label={previewName}
                      frame={opt.id}
                      size="md"
                    />
                    <div className="text-center leading-tight pt-1">
                      <p className="text-[11px] font-bold text-[#1f330a]">
                        {opt.label}
                      </p>
                      <p className="text-[10px] text-[#567d28]">
                        {opt.previewHint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Custom Display Name Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#243b0d]">
                    Nama Tampilan Kustom (Opsional)
                  </label>
                  <span className="text-[10px] font-mono-num text-[#567d28]">
                    {draft.customName.length}/{MAX_CUSTOM_NAME_LEN}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={MAX_CUSTOM_NAME_LEN}
                  value={draft.customName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, customName: e.target.value }))
                  }
                  placeholder={`Default: ${tgProfile.displayName}`}
                  className="w-full rounded-xl bg-white border border-[#3a5a18]/25 px-3.5 py-2 text-sm text-[#1f330a] placeholder-[#6b7e50] focus:outline-none focus:border-[#5e852d]"
                />
              </div>

              {/* Preset Name Frames */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#243b0d]">
                  Preset Bingkai Nama
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {NAME_FRAME_PRESETS.map((preset) => {
                    const isSelected = draft.namePreset === preset.id;
                    const pStyle = NAME_PALETTES[preset.palette];
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({
                            ...prev,
                            namePreset: preset.id,
                            namePalette: preset.palette,
                            nameBorderStyle: preset.borderStyle,
                            nameIcon: preset.icon,
                          }));
                          playCuteSound('pop');
                        }}
                        className={`rounded-xl px-2.5 py-2 text-left border-2 transition-all cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? 'bg-[#eef8e0] border-[#4d7c0f] shadow-sm'
                            : 'bg-white/85 hover:bg-white border-[#3a5a18]/15'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[11px]"
                          style={{
                            backgroundColor: pStyle.bg,
                            borderColor: pStyle.border,
                            borderStyle: preset.borderStyle,
                            borderWidth: '2px',
                          }}
                        >
                          {preset.icon || 'Aa'}
                        </span>
                        <span className="text-[11px] font-bold text-[#1f330a] truncate">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Pastel Palette */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#243b0d]">
                  Warna Bingkai
                </p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(NAME_PALETTES) as NamePaletteId[]).map((palId) => {
                    const pal = NAME_PALETTES[palId];
                    const isSelected = draft.namePalette === palId;
                    return (
                      <button
                        key={palId}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({ ...prev, namePalette: palId }));
                          playCuteSound('pop');
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#3a5a18] bg-[#eef8e0] scale-[1.03]'
                            : 'border-[#3a5a18]/15 bg-white/85 hover:bg-white'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: pal.swatch }}
                        />
                        <span>{pal.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Border Style */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#243b0d]">
                  Model Garis Bingkai
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {NAME_BORDER_STYLE_OPTIONS.map((opt) => {
                    const isSelected = draft.nameBorderStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({
                            ...prev,
                            nameBorderStyle: opt.id,
                          }));
                          playCuteSound('pop');
                        }}
                        className={`px-2 py-2 rounded-xl text-[11px] font-bold border-2 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#6f923e] border-[#3a5a18] text-white'
                            : 'bg-white/85 hover:bg-white border-[#3a5a18]/15 text-[#243b0d]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mini Sticker Icon */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#243b0d]">
                  Stiker Mini Samping Nama
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {NAME_ICON_OPTIONS.map((emoji) => {
                    const isSelected = draft.nameIcon === emoji;
                    return (
                      <button
                        key={emoji || 'none'}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({ ...prev, nameIcon: emoji }));
                          playCuteSound('pop');
                        }}
                        className={`min-w-[38px] h-[36px] px-2 rounded-xl text-sm font-bold border-2 transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#eef8e0] border-[#4d7c0f] scale-105'
                            : 'bg-white/85 hover:bg-white border-[#3a5a18]/15'
                        }`}
                      >
                        {emoji || <span className="text-[10px] text-[#567d28]">Polos</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-white/80 border-t border-[#3a5a18]/15 flex items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_BUYER_PROFILE_STYLE);
              playCuteSound('back');
            }}
            className="min-h-[42px] px-3.5 rounded-full bg-white hover:bg-[#f2f8ea] border border-[#3a5a18]/25 text-xs font-bold text-[#36510b] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex-1 min-h-[42px] rounded-full bg-[#6f923e] hover:bg-[#5f8033] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Simpan Profil</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
