import { USERNAME_REGEX, MAX_USERNAME_LEN } from '../types';

interface TelegramUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramUser;
  };
  ready?: () => void;
  expand?: () => void;
  openTelegramLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged?: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export interface BuyerTelegramProfile {
  telegramId?: number;
  displayName: string;
  username: string; // Always prefixed with '@', e.g. '@duckLingy'
  handleKey: string; // Normalized lowercase without '@', e.g. 'ducklingy'
  photoUrl?: string;
  isTelegram: boolean;
}

const MANUAL_HANDLE_STORAGE_KEY = 'kerocoo_manual_buyer_handle';

export function normalizeBuyerHandle(raw: string): {
  username: string;
  handleKey: string;
} | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return null;
  const withAt = cleaned.startsWith('@') ? cleaned : `@${cleaned}`;
  if (withAt.length > MAX_USERNAME_LEN || !USERNAME_REGEX.test(withAt)) {
    return null;
  }
  return {
    username: withAt,
    handleKey: withAt.slice(1).toLowerCase(),
  };
}

export function getSavedManualBuyerHandle(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(MANUAL_HANDLE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveManualBuyerHandle(handle: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (!handle.trim()) {
      window.localStorage.removeItem(MANUAL_HANDLE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(MANUAL_HANDLE_STORAGE_KEY, handle.trim());
    }
  } catch {
    // Ignore storage restriction
  }
}

function buildProfileFromTelegramUser(user: TelegramUser): BuyerTelegramProfile | null {
  const fullName = [user.first_name, user.last_name]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(' ')
    .trim();

  const rawUsername = (user.username || '').trim();
  const parsed = rawUsername ? normalizeBuyerHandle(rawUsername) : null;
  const safePhoto =
    typeof user.photo_url === 'string' && user.photo_url.startsWith('https://')
      ? user.photo_url
      : undefined;

  if (parsed) {
    return {
      telegramId: typeof user.id === 'number' ? user.id : undefined,
      displayName: fullName || parsed.username,
      username: parsed.username,
      handleKey: parsed.handleKey,
      photoUrl: safePhoto,
      isTelegram: true,
    };
  }

  // Telegram user without public @username
  if (typeof user.id === 'number') {
    return {
      telegramId: user.id,
      displayName: fullName || `User ${user.id}`,
      username: `@id_${user.id}`,
      handleKey: `id_${user.id}`,
      photoUrl: safePhoto,
      isTelegram: true,
    };
  }

  return null;
}

function parseUserFromInitDataString(rawInitData: string): TelegramUser | null {
  if (!rawInitData) return null;
  try {
    const params = new URLSearchParams(rawInitData);
    const userJson = params.get('user');
    if (!userJson) return null;
    const parsed = JSON.parse(userJson) as TelegramUser;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function extractTgWebAppDataFromUrl(): string {
  try {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const hashParams = new URLSearchParams(hash);
      const fromHash = hashParams.get('tgWebAppData');
      if (fromHash) return fromHash;
    }
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get('tgWebAppData');
    if (fromSearch) return fromSearch;
  } catch {
    // Ignore malformed URL params
  }
  return '';
}

export function initTelegramWebApp(): BuyerTelegramProfile | null {
  if (typeof window === 'undefined') return null;

  const wa = window.Telegram?.WebApp;
  if (wa) {
    try {
      wa.ready?.();
      wa.expand?.();
    } catch {
      // Ignore if environment restricts Telegram WebApp API
    }

    if (wa.initDataUnsafe?.user) {
      const profile = buildProfileFromTelegramUser(wa.initDataUnsafe.user);
      if (profile) return profile;
    }

    if (typeof wa.initData === 'string' && wa.initData) {
      const parsedUser = parseUserFromInitDataString(wa.initData);
      if (parsedUser) {
        const profile = buildProfileFromTelegramUser(parsedUser);
        if (profile) return profile;
      }
    }
  }

  // Fallback for Telegram WebViews that pass tgWebAppData in URL hash/search
  const urlInitData = extractTgWebAppDataFromUrl();
  if (urlInitData) {
    const parsedUser = parseUserFromInitDataString(urlInitData);
    if (parsedUser) {
      const profile = buildProfileFromTelegramUser(parsedUser);
      if (profile) return profile;
    }
  }

  // Fallback ONLY for manual browser lookup (clearly marked isTelegram: false)
  const saved = getSavedManualBuyerHandle();
  const parsed = saved ? normalizeBuyerHandle(saved) : null;
  if (parsed) {
    return {
      displayName: parsed.username,
      username: parsed.username,
      handleKey: parsed.handleKey,
      isTelegram: false,
    };
  }

  return null;
}

export function triggerTelegramHaptic(
  kind: 'light' | 'medium' | 'success' | 'warning'
): void {
  if (typeof window === 'undefined') return;
  try {
    const haptic = window.Telegram?.WebApp?.HapticFeedback;
    if (!haptic) return;
    if (kind === 'success' || kind === 'warning') {
      haptic.notificationOccurred?.(kind);
    } else {
      haptic.impactOccurred?.(kind);
    }
  } catch {
    // Ignore haptic error
  }
}

export function buildTelegramClaimUrl(
  ownerTelegramUrl: string,
  message: string
): string {
  const base = ownerTelegramUrl.trim() || 'https://t.me/duckLingy';
  const cleanHandle = base
    .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '')
    .replace(/^@/, '')
    .split(/[?/]/)[0];
  const target = cleanHandle ? `https://t.me/${cleanHandle}` : 'https://t.me/duckLingy';
  return `${target}?text=${encodeURIComponent(message)}`;
}
