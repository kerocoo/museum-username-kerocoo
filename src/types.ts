export const USERNAME_CATEGORIES = [
  'uncommon',
  'related BA',
  'tamping',
  'related girl',
  'bahasa lain',
  'related boy',
  'nsfw',
  'collect only',
  'idol',
  '2D',
  'tamdal',
  'flash sale',
] as const;

export type UsernameCategory = (typeof USERNAME_CATEGORIES)[number];

export const USERNAME_STATUSES = [
  'available to buy',
  'booked',
  'sold',
] as const;

export type UsernameStatus = (typeof USERNAME_STATUSES)[number];

export const BUYER_TAG_COLORS = [
  'pink',
  'merah',
  'biru',
  'abu abu',
  'hitam',
  'hijau',
  'kuning',
  'ungu',
  'putih',
  'coklat',
  'gold',
] as const;

export type BuyerTagColor = (typeof BUYER_TAG_COLORS)[number];

export const BUYER_TAG_STYLES: Record<
  BuyerTagColor,
  { label: string; swatchClass: string; badgeClass: string }
> = {
  pink: {
    label: 'Pink',
    swatchClass: 'bg-pink-400 border-pink-100',
    badgeClass: 'bg-pink-300 text-pink-950 border-pink-100 shadow-sm',
  },
  merah: {
    label: 'Merah',
    swatchClass: 'bg-red-600 border-red-200',
    badgeClass: 'bg-red-600 text-white border-red-200/80 shadow-sm',
  },
  biru: {
    label: 'Biru',
    swatchClass: 'bg-blue-600 border-blue-200',
    badgeClass: 'bg-blue-600 text-white border-blue-200/80 shadow-sm',
  },
  'abu abu': {
    label: 'Abu Abu',
    swatchClass: 'bg-slate-500 border-slate-200',
    badgeClass: 'bg-slate-600 text-white border-slate-300/80 shadow-sm',
  },
  hitam: {
    label: 'Hitam',
    swatchClass: 'bg-neutral-950 border-white/50',
    badgeClass: 'bg-neutral-950 text-white border-white/45 shadow-sm',
  },
  hijau: {
    label: 'Hijau',
    swatchClass: 'bg-emerald-600 border-emerald-200',
    badgeClass: 'bg-emerald-600 text-white border-emerald-200/80 shadow-sm',
  },
  kuning: {
    label: 'Kuning',
    swatchClass: 'bg-yellow-300 border-yellow-100',
    badgeClass: 'bg-yellow-300 text-yellow-950 border-yellow-100 shadow-sm',
  },
  ungu: {
    label: 'Ungu',
    swatchClass: 'bg-purple-600 border-purple-200',
    badgeClass: 'bg-purple-600 text-white border-purple-200/80 shadow-sm',
  },
  putih: {
    label: 'Putih',
    swatchClass: 'bg-white border-slate-300',
    badgeClass: 'bg-white text-slate-900 border-slate-200 shadow-sm',
  },
  coklat: {
    label: 'Coklat',
    swatchClass: 'bg-amber-900 border-amber-300',
    badgeClass: 'bg-amber-900 text-amber-50 border-amber-300/60 shadow-sm',
  },
  gold: {
    label: 'Gold',
    swatchClass: 'bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-500 border-amber-100',
    badgeClass:
      'bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 text-amber-950 border-amber-100 shadow-[0_2px_10px_rgba(251,191,36,0.4)]',
  },
};

export const DESCRIPTION_PRESETS = [
  'username bersih',
  'available nego',
  'nett',
  'not for sale',
  'ready pindah',
  'avail cicil',
  'flash sale',
  'inrush',
  'diskon 10%',
  'fullpay diskon 15%',
  'spesial harga',
] as const;

export const USERNAME_REGEX = /^@[a-zA-Z0-9_]{1,63}$/;
export const MAX_USERNAME_LEN = 64;
export const MAX_BUYER_USERNAME_LEN = 64;
export const MAX_DESCRIPTION_LEN = 300;
export const MAX_KEPT_DATE_LEN = 32;
export const MAX_REFERENCE_PHOTO_LEN = 250_000;
export const MAX_PRICE = 1_000_000_000;
export const OWNER_EMAIL = 'meicyagsaputri@gmail.com';

export const STAMPS_PER_COIN = 7;
export const MIN_STAMP_PURCHASE_RP = 20_000;
export const MAX_LOYALTY_NOTE_LEN = 160;
export const MAX_DISPLAY_NAME_LEN = 80;

export type ClawToyKind =
  | 'bear'
  | 'heart'
  | 'bunny'
  | 'cat'
  | 'frog'
  | 'gift'
  | 'star'
  | 'capsule';

export interface ClawPrizeDefinition {
  id: string;
  label: string;
  toyKind: ClawToyKind;
  toyLabel: string;
  weight: number;
}

export const CLAW_PRIZES: readonly ClawPrizeDefinition[] = [
  { id: 'teddy', label: '🧸', toyKind: 'bear', toyLabel: 'Teddy Cozy', weight: 10 },
  { id: 'heart', label: '💝', toyKind: 'heart', toyLabel: 'Plushie Hati', weight: 10 },
  {
    id: 'random_tamping',
    label: '@ random tamping',
    toyKind: 'bunny',
    toyLabel: 'Bunny Cream',
    weight: 8,
  },
  {
    id: 'random_sop',
    label: '@ random sop',
    toyKind: 'cat',
    toyLabel: 'Neko Peach',
    weight: 8,
  },
  {
    id: 'random_tamdal',
    label: '@ random tamdal',
    toyKind: 'frog',
    toyLabel: 'Kerocoo Frog',
    weight: 8,
  },
  { id: 'noktel', label: 'noktel', toyKind: 'capsule', toyLabel: 'Kapsul Mint', weight: 6 },
  { id: 'sub_ma', label: '100 sub ma', toyKind: 'star', toyLabel: 'Bintang Pastel', weight: 6 },
  { id: 'qr_deco', label: 'qr deco custom', toyKind: 'gift', toyLabel: 'Kotak Pita', weight: 7 },
  { id: 'v5', label: 'voucher 5%', toyKind: 'capsule', toyLabel: 'Kapsul Vanilla', weight: 12 },
  { id: 'v8', label: 'voucher 8%', toyKind: 'bear', toyLabel: 'Teddy Mocha', weight: 10 },
  { id: 'v10', label: 'voucher 10%', toyKind: 'heart', toyLabel: 'Plushie Berry', weight: 8 },
  { id: 'v12', label: 'voucher 12%', toyKind: 'bunny', toyLabel: 'Bunny Matcha', weight: 4 },
  { id: 'v15', label: 'voucher 15%', toyKind: 'star', toyLabel: 'Bintang Emas', weight: 3 },
] as const;

export const CLAW_PRIZE_LABELS = CLAW_PRIZES.map((p) => p.label);

export function formatClawPrizeLabelForBuyer(label: string): string {
  return label.replace(/\s*\(yang under 10k\)\s*/gi, '').trim();
}

export type ClawClaimStatus = 'unclaimed' | 'claimed';

export interface LoyaltyCard {
  id: string; // normalized lowercase handleKey without '@'
  handleKey: string;
  buyerUsername: string; // prefixed with '@'
  displayName?: string;
  stamps: number; // 0..6
  totalStamps: number;
  coins: number;
  totalWins: number;
  lastPurchaseAmount?: number;
  lastPurchaseNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClawWin {
  id: string;
  handleKey: string;
  buyerUsername: string;
  displayName?: string;
  toyKind: ClawToyKind;
  prizeLabel: string;
  claimCode: string;
  claimStatus: ClawClaimStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UsernameItem {
  id: string;
  username: string;
  category: UsernameCategory;
  status: UsernameStatus;
  description?: string;
  keptDate?: string;
  price: number;
  askOwnerPrice?: boolean;
  availableForTrade?: boolean;
  buyerUsername?: string;
  buyerTagColor?: BuyerTagColor;
  referencePhotoUrl?: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminCardItem {
  id: string;
  name: string;
  role: string;
  photoUrl?: string;
  verticalTag: string;
  galleryHandle?: string;
  paymentChannel?: string;
  anotherHandle?: string;
  botHandle?: string;
  telegramUrl: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreConfig {
  telegramAccountUrl: string;
  telegramBotUrl: string;
  primaryBuyTarget: 'account' | 'bot';
  testimonialUrl: string;
  howToOrderSteps: string[];
  howToOrderNote?: string;
  updatedAt?: unknown;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  telegramAccountUrl: 'https://t.me/duckLingy',
  telegramBotUrl: 'https://t.me/payusnbot',
  primaryBuyTarget: 'account',
  testimonialUrl: 'https://t.me/mentuuL',
  howToOrderSteps: [
    'Klik tombol start lalu pilih menu list usn untuk melihat pilihan kategori jenis username.',
    'Pilih kategori yang kamu mau (contoh: uncommon, related BA, tamping, related girl, dll).',
    'Klik salah satu @username untuk melihat status ketersediaan, keterangan, tanggal keep, dan harga.',
    'Tekan tombol beli sekarang untuk langsung diarahkan ke Telegram owner (t.me/duckLingy) atau bot pembayaran (@payusnbot).',
    'Kirim format order dan lakukan pembayaran sesuai arahan admin, lalu cek testimoni di t.me/mentuuL.',
  ],
  howToOrderNote:
    'Semua username yang tertera di list otomatis terupdate. Pastikan bertransaksi hanya melalui admin resmi dan channel payment @mourah.',
};

export const DEFAULT_OWNER_CARD: AdminCardItem = {
  id: 'owner-ducklingy',
  name: 'yew cyrene',
  role: 'OWNER',
  photoUrl: './assets/owner-avatar.jpg',
  verticalTag: 'DUCKLINGY',
  galleryHandle: '@kerocoo',
  paymentChannel: '@mourah',
  anotherHandle: '@kerocoobot',
  botHandle: '@payusnbot',
  telegramUrl: 'https://t.me/duckLingy',
  sortOrder: 0,
};

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return 'Rp. ' + safe.toLocaleString('id-ID');
}

export function formatUsernamePrice(item: Pick<UsernameItem, 'price' | 'askOwnerPrice'>): string {
  if (item.askOwnerPrice) return 'Ask Owner';
  return formatRupiah(item.price);
}

export function isPremiumPricedUsername(
  item: Pick<UsernameItem, 'price' | 'askOwnerPrice' | 'status'>
): boolean {
  return item.status !== 'sold' && !item.askOwnerPrice && item.price > 100000;
}

export function isBuyerTagColor(value: unknown): value is BuyerTagColor {
  return (
    typeof value === 'string' &&
    (BUYER_TAG_COLORS as readonly string[]).includes(value)
  );
}

export function isNotForSaleDescription(description?: string): boolean {
  return Boolean(description && description.toLowerCase().includes('not for sale'));
}

export function normalizeTelegramUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return 'https://t.me/duckLingy';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const clean = trimmed.replace(/^@/, '').replace(/^t\.me\//i, '');
  return `https://t.me/${clean}`;
}
