export type AvatarFrameId =
  | 'none'
  | 'heart-sparkle'
  | 'lace-royal'
  | 'daisy-stitch'
  | 'strawberry-lace'
  | 'matcha-leaf'
  | 'ribbon-coquette'
  | 'cloud-star'
  | 'bear-ears'
  | 'bunny-ears';

export type NameFramePresetId =
  | 'plain'
  | 'stitched-cream'
  | 'pink-lace'
  | 'matcha-tag'
  | 'gold-royal'
  | 'sky-cloud'
  | 'choco-cookie'
  | 'star-ticket';

export type NameBorderStyle = 'dashed' | 'double' | 'solid';

export type NamePaletteId =
  | 'cream'
  | 'pink'
  | 'matcha'
  | 'butter'
  | 'sky'
  | 'lavender'
  | 'cocoa';

export interface BuyerProfileStyle {
  avatarFrame: AvatarFrameId;
  namePreset: NameFramePresetId;
  customName: string; // empty = use Telegram displayName
  namePalette: NamePaletteId;
  nameBorderStyle: NameBorderStyle;
  nameIcon: string; // '' or cute emoji accent
}

export const DEFAULT_BUYER_PROFILE_STYLE: BuyerProfileStyle = {
  avatarFrame: 'daisy-stitch',
  namePreset: 'stitched-cream',
  customName: '',
  namePalette: 'cream',
  nameBorderStyle: 'dashed',
  nameIcon: '🎀',
};

export const AVATAR_FRAME_OPTIONS: ReadonlyArray<{
  id: AvatarFrameId;
  label: string;
  previewHint: string;
}> = [
  { id: 'heart-sparkle', label: 'Hati Bersinar', previewHint: 'Glow, mutiara & pita' },
  { id: 'lace-royal', label: 'Mahkota Renda', previewHint: 'Tiara, renda & kilau' },
  { id: 'daisy-stitch', label: 'Bordir Daisy', previewHint: '6 bunga & lebah mini' },
  { id: 'strawberry-lace', label: 'Renda Stroberi', previewHint: 'Renda, beri & pita' },
  { id: 'matcha-leaf', label: 'Bordir Matcha', previewHint: 'Sulur daun & bunga' },
  { id: 'ribbon-coquette', label: 'Pita Coquette', previewHint: '3 pita & liontin hati' },
  { id: 'cloud-star', label: 'Awan Bintang', previewHint: 'Awan, bulan & bintang' },
  { id: 'bear-ears', label: 'Kuping Beruang', previewHint: 'Pita, jejak & kancing' },
  { id: 'bunny-ears', label: 'Kuping Kelinci', previewHint: 'Bunga, wortel & pita' },
  { id: 'none', label: 'Polos', previewHint: 'Simpel' },
];

export const NAME_PALETTES: Record<
  NamePaletteId,
  {
    label: string;
    bg: string;
    border: string;
    text: string;
    swatch: string;
    innerRing: string;
  }
> = {
  cream: {
    label: 'Cream',
    bg: '#fffaf0',
    border: '#b08968',
    text: '#432818',
    swatch: '#fff4df',
    innerRing: '#e6ccb2',
  },
  pink: {
    label: 'Pink',
    bg: '#fff0f5',
    border: '#db2777',
    text: '#701a3f',
    swatch: '#fbcfe8',
    innerRing: '#f9a8d4',
  },
  matcha: {
    label: 'Matcha',
    bg: '#f2fae6',
    border: '#4d7c0f',
    text: '#243b0d',
    swatch: '#d9f99d',
    innerRing: '#bef264',
  },
  butter: {
    label: 'Butter',
    bg: '#fefce8',
    border: '#ca8a04',
    text: '#5c3c00',
    swatch: '#fef08a',
    innerRing: '#fde047',
  },
  sky: {
    label: 'Sky',
    bg: '#f0f9ff',
    border: '#0284c7',
    text: '#0c4a6e',
    swatch: '#bae6fd',
    innerRing: '#7dd3fc',
  },
  lavender: {
    label: 'Lavender',
    bg: '#f5f3ff',
    border: '#7c3aed',
    text: '#3b0764',
    swatch: '#ddd6fe',
    innerRing: '#c4b5fd',
  },
  cocoa: {
    label: 'Cocoa',
    bg: '#5c3d28',
    border: '#fde68a',
    text: '#fffaf0',
    swatch: '#7c5338',
    innerRing: '#d4a373',
  },
};

export const NAME_FRAME_PRESETS: ReadonlyArray<{
  id: NameFramePresetId;
  label: string;
  palette: NamePaletteId;
  borderStyle: NameBorderStyle;
  icon: string;
}> = [
  { id: 'plain', label: 'Minimalis', palette: 'cream', borderStyle: 'solid', icon: '' },
  {
    id: 'stitched-cream',
    label: 'Kain Bordir',
    palette: 'cream',
    borderStyle: 'dashed',
    icon: '🌼',
  },
  {
    id: 'pink-lace',
    label: 'Pita Pink',
    palette: 'pink',
    borderStyle: 'dashed',
    icon: '🎀',
  },
  {
    id: 'matcha-tag',
    label: 'Tag Matcha',
    palette: 'matcha',
    borderStyle: 'dashed',
    icon: '🐸',
  },
  {
    id: 'gold-royal',
    label: 'Gold Mewah',
    palette: 'butter',
    borderStyle: 'double',
    icon: '⭐',
  },
  {
    id: 'sky-cloud',
    label: 'Awan Pastel',
    palette: 'sky',
    borderStyle: 'dashed',
    icon: '☁️',
  },
  {
    id: 'choco-cookie',
    label: 'Coklat Hangat',
    palette: 'cocoa',
    borderStyle: 'dashed',
    icon: '🧸',
  },
  {
    id: 'star-ticket',
    label: 'Tiket Bintang',
    palette: 'lavender',
    borderStyle: 'double',
    icon: '✨',
  },
];

export const NAME_ICON_OPTIONS = [
  '',
  '🎀',
  '🌸',
  '🌼',
  '🍓',
  '🧸',
  '🐸',
  '🐾',
  '⭐',
  '💌',
  '☁️',
  '✨',
] as const;

export const NAME_BORDER_STYLE_OPTIONS: ReadonlyArray<{
  id: NameBorderStyle;
  label: string;
}> = [
  { id: 'dashed', label: 'Bordir Putus-Putus' },
  { id: 'double', label: 'Garis Ganda' },
  { id: 'solid', label: 'Solid Lembut' },
];

export const MAX_CUSTOM_NAME_LEN = 32;

const STORAGE_PREFIX = 'kerocoo_buyer_profile_style_';

function isValidAvatarFrame(val: unknown): val is AvatarFrameId {
  return AVATAR_FRAME_OPTIONS.some((opt) => opt.id === val);
}

function isValidNamePreset(val: unknown): val is NameFramePresetId {
  return NAME_FRAME_PRESETS.some((opt) => opt.id === val);
}

function isValidPalette(val: unknown): val is NamePaletteId {
  return typeof val === 'string' && val in NAME_PALETTES;
}

function isValidBorderStyle(val: unknown): val is NameBorderStyle {
  return NAME_BORDER_STYLE_OPTIONS.some((opt) => opt.id === val);
}

export function loadBuyerProfileStyle(handleKey?: string): BuyerProfileStyle {
  if (typeof window === 'undefined' || !handleKey) {
    return DEFAULT_BUYER_PROFILE_STYLE;
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${handleKey.toLowerCase()}`);
    if (!raw) return DEFAULT_BUYER_PROFILE_STYLE;
    const parsed = JSON.parse(raw) as Partial<BuyerProfileStyle>;
    return {
      avatarFrame: isValidAvatarFrame(parsed.avatarFrame)
        ? parsed.avatarFrame
        : DEFAULT_BUYER_PROFILE_STYLE.avatarFrame,
      namePreset: isValidNamePreset(parsed.namePreset)
        ? parsed.namePreset
        : DEFAULT_BUYER_PROFILE_STYLE.namePreset,
      customName:
        typeof parsed.customName === 'string'
          ? parsed.customName.trim().slice(0, MAX_CUSTOM_NAME_LEN)
          : '',
      namePalette: isValidPalette(parsed.namePalette)
        ? parsed.namePalette
        : DEFAULT_BUYER_PROFILE_STYLE.namePalette,
      nameBorderStyle: isValidBorderStyle(parsed.nameBorderStyle)
        ? parsed.nameBorderStyle
        : DEFAULT_BUYER_PROFILE_STYLE.nameBorderStyle,
      nameIcon:
        typeof parsed.nameIcon === 'string' &&
        (NAME_ICON_OPTIONS as readonly string[]).includes(parsed.nameIcon)
          ? parsed.nameIcon
          : DEFAULT_BUYER_PROFILE_STYLE.nameIcon,
    };
  } catch {
    return DEFAULT_BUYER_PROFILE_STYLE;
  }
}

export function saveBuyerProfileStyle(
  handleKey: string,
  style: BuyerProfileStyle
): void {
  if (typeof window === 'undefined' || !handleKey) return;
  try {
    const sanitized: BuyerProfileStyle = {
      ...style,
      customName: style.customName.trim().slice(0, MAX_CUSTOM_NAME_LEN),
    };
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${handleKey.toLowerCase()}`,
      JSON.stringify(sanitized)
    );
  } catch {
    // Ignore storage restriction
  }
}

export function resolveBuyerDisplayName(
  telegramDisplayName: string,
  style: BuyerProfileStyle
): string {
  const custom = style.customName.trim();
  return custom || telegramDisplayName;
}
