import React, { useEffect, useMemo, useState } from 'react';
import {
  deleteDoc,
  deleteField,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  Gift,
  ImagePlus,
  Layers,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAccount,
} from '../firebase';
import {
  type AdminCardItem,
  BUYER_TAG_COLORS,
  BUYER_TAG_STYLES,
  type BuyerTagColor,
  DEFAULT_OWNER_CARD,
  DESCRIPTION_PRESETS,
  formatRupiah,
  formatUsernamePrice,
  isBuyerTagColor,
  MAX_BUYER_USERNAME_LEN,
  MAX_DESCRIPTION_LEN,
  MAX_KEPT_DATE_LEN,
  MAX_PRICE,
  MAX_REFERENCE_PHOTO_LEN,
  MAX_USERNAME_LEN,
  OWNER_EMAIL,
  type StoreConfig,
  USERNAME_CATEGORIES,
  USERNAME_REGEX,
  USERNAME_STATUSES,
  type UsernameCategory,
  type UsernameItem,
  type UsernameStatus,
} from '../types';
import { compressImageToDataUrl, isSafeImageUrl } from '../utils/imageCompress';
import { KeptDateCalendarPicker } from './KeptDateCalendarPicker';
import { OwnerLoyaltyTab } from './OwnerLoyaltyTab';

interface OwnerPanelProps {
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  usernames: UsernameItem[];
  adminCards: AdminCardItem[];
  storeConfig: StoreConfig;
  hasStoreConfigDoc: boolean;
  onBack: () => void;
}

function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd} - ${mm} - ${yyyy}`;
}

interface ParsedBatchEntry {
  username: string;
  priceOverride?: number;
  askOwnerOverride?: boolean;
}

function parsePriceToken(raw: string): { price?: number; askOwner?: boolean } | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;
  if (cleaned === 'ask' || cleaned === 'ask owner' || cleaned === 'askowner') {
    return { askOwner: true, price: 0 };
  }

  const normalized = cleaned.replace(/^rp\.?\s*/i, '').replace(/\s+/g, '');
  const suffixMatch = normalized.match(/^(\d+(?:[.,]\d+)?)(k|rb|ribu|jt|juta)?$/i);
  if (suffixMatch) {
    const numRaw = suffixMatch[1];
    const suffix = (suffixMatch[2] || '').toLowerCase();
    let base: number;
    if (suffix) {
      base = Number(numRaw.replace(',', '.'));
    } else {
      base = Number(numRaw.replace(/[.,]/g, ''));
    }
    if (!Number.isFinite(base) || base < 0) return null;
    const multiplier =
      suffix === 'k' || suffix === 'rb' || suffix === 'ribu'
        ? 1000
        : suffix === 'jt' || suffix === 'juta'
          ? 1_000_000
          : 1;
    const finalVal = Math.round(base * multiplier);
    if (finalVal > MAX_PRICE) return null;
    return { price: finalVal, askOwner: false };
  }

  return null;
}

function parseBatchUsernameInput(text: string): {
  entries: ParsedBatchEntry[];
  invalidTokens: string[];
  duplicateInBatch: string[];
} {
  const entries: ParsedBatchEntry[] = [];
  const invalidTokens: string[] = [];
  const duplicateInBatch: string[] = [];
  const seen = new Set<string>();
  const seenDupes = new Set<string>();

  const lines = text.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Check if the line looks like: "@username <price>" or "@username - <price>" or "@username | <price>"
    const sepMatch = line.match(/^(@?[a-zA-Z0-9_]+)\s*(?:[-|:]|\s+)\s*(.+)$/);
    if (sepMatch) {
      const maybeHandle = sepMatch[1].startsWith('@')
        ? sepMatch[1]
        : `@${sepMatch[1]}`;
      const maybeRest = sepMatch[2].trim();
      const parsedPrice = parsePriceToken(maybeRest);
      if (parsedPrice) {
        if (USERNAME_REGEX.test(maybeHandle) && maybeHandle.length <= MAX_USERNAME_LEN) {
          const lower = maybeHandle.toLowerCase();
          if (!seen.has(lower)) {
            seen.add(lower);
            entries.push({
              username: maybeHandle,
              priceOverride: parsedPrice.price,
              askOwnerOverride: parsedPrice.askOwner,
            });
          } else if (!seenDupes.has(lower)) {
            seenDupes.add(lower);
            duplicateInBatch.push(maybeHandle);
          }
        } else {
          invalidTokens.push(sepMatch[1]);
        }
        continue;
      }
    }

    // Otherwise split by commas or whitespace for multiple handles on one line
    const tokens = line.split(/[\s,;]+/).filter(Boolean);
    for (const token of tokens) {
      const normalized = token.startsWith('@') ? token : `@${token}`;
      if (USERNAME_REGEX.test(normalized) && normalized.length <= MAX_USERNAME_LEN) {
        const lower = normalized.toLowerCase();
        if (!seen.has(lower)) {
          seen.add(lower);
          entries.push({ username: normalized });
        } else if (!seenDupes.has(lower)) {
          seenDupes.add(lower);
          duplicateInBatch.push(normalized);
        }
      } else {
        invalidTokens.push(token);
      }
    }
  }

  return { entries, invalidTokens, duplicateInBatch };
}

function parseQuickSoldInput(text: string): {
  handles: string[];
  invalidTokens: string[];
  duplicateCount: number;
} {
  const handles: string[] = [];
  const invalidTokens: string[] = [];
  const seen = new Set<string>();
  let duplicateCount = 0;

  const tokens = text
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const normalized = token.startsWith('@') ? token : `@${token}`;
    if (
      USERNAME_REGEX.test(normalized) &&
      normalized.length <= MAX_USERNAME_LEN
    ) {
      const lower = normalized.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        handles.push(normalized);
      } else {
        duplicateCount += 1;
      }
    } else {
      invalidTokens.push(token);
    }
  }

  return { handles, invalidTokens, duplicateCount };
}

export function OwnerPanel({
  user,
  isAdmin,
  authLoading,
  usernames,
  adminCards,
  storeConfig,
  hasStoreConfigDoc,
  onBack,
}: OwnerPanelProps) {
  const [activeTab, setActiveTab] = useState<'usernames' | 'loyalty' | 'settings' | 'admins'>('usernames');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Username form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'single' | 'batch' | 'quick-sold'>('single');
  const [usernameInput, setUsernameInput] = useState('');
  const [batchUsernamesInput, setBatchUsernamesInput] = useState('');
  const [quickSoldInput, setQuickSoldInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<UsernameCategory>('uncommon');
  const [statusInput, setStatusInput] = useState<UsernameStatus>('available to buy');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [keptDateInput, setKeptDateInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [askOwnerPriceInput, setAskOwnerPriceInput] = useState(false);
  const [availableForTradeInput, setAvailableForTradeInput] = useState(false);
  const [buyerUsernameInput, setBuyerUsernameInput] = useState('');
  const [buyerTagColorInput, setBuyerTagColorInput] = useState<BuyerTagColor>('pink');
  const [referencePhotoUrlInput, setReferencePhotoUrlInput] = useState('');
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [filterCategory, setFilterCategory] = useState<
    'all' | 'trade' | 'sold' | UsernameCategory
  >('all');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Store config form state
  const [tgAccount, setTgAccount] = useState(storeConfig.telegramAccountUrl);
  const [tgBot, setTgBot] = useState(storeConfig.telegramBotUrl);
  const [primaryTarget, setPrimaryTarget] = useState<'account' | 'bot'>(
    storeConfig.primaryBuyTarget
  );
  const [testimonialUrl, setTestimonialUrl] = useState(storeConfig.testimonialUrl);
  const [stepsText, setStepsText] = useState(storeConfig.howToOrderSteps.join('\n'));
  const [orderNote, setOrderNote] = useState(storeConfig.howToOrderNote || '');

  useEffect(() => {
    setTgAccount(storeConfig.telegramAccountUrl);
    setTgBot(storeConfig.telegramBotUrl);
    setPrimaryTarget(storeConfig.primaryBuyTarget);
    setTestimonialUrl(storeConfig.testimonialUrl);
    setStepsText(storeConfig.howToOrderSteps.join('\n'));
    setOrderNote(storeConfig.howToOrderNote || '');
  }, [storeConfig]);

  // Admin card form state
  const [adminName, setAdminName] = useState('');
  const [adminRole, setAdminRole] = useState('ADMIN');
  const [adminTgUrl, setAdminTgUrl] = useState('https://t.me/');
  const [adminVerticalTag, setAdminVerticalTag] = useState('KEROCOO');
  const [adminGallery, setAdminGallery] = useState('@kerocoo');
  const [adminPayment, setAdminPayment] = useState('@mourah');
  const [adminBot, setAdminBot] = useState('@payusnbot');
  const [adminPhoto, setAdminPhoto] = useState('');

  const flashSuccess = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4500);
  };

  const resetUsernameForm = () => {
    setEditingId(null);
    setUsernameInput('');
    setBatchUsernamesInput('');
    setQuickSoldInput('');
    setStatusInput('available to buy');
    setDescriptionInput('');
    setKeptDateInput('');
    setPriceInput('');
    setAskOwnerPriceInput(false);
    setAvailableForTradeInput(false);
    setBuyerUsernameInput('');
    setBuyerTagColorInput('pink');
    setReferencePhotoUrlInput('');
  };

  const handleLogin = async () => {
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.'
      );
    }
  };

  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setPhotoProcessing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setReferencePhotoUrlInput(dataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal memproses foto referensi.'
      );
    } finally {
      setPhotoProcessing(false);
    }
  };

  const existingByHandle = useMemo(() => {
    const map = new Map<string, UsernameItem>();
    for (const item of usernames) {
      const key = item.username.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, item);
      }
    }
    return map;
  }, [usernames]);

  const parsedBatch = useMemo(
    () => parseBatchUsernameInput(batchUsernamesInput),
    [batchUsernamesInput]
  );

  const singleDuplicateMatch = useMemo(() => {
    const trimmed = usernameInput.trim();
    if (!trimmed) return null;
    const normalized = trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
    const match = existingByHandle.get(normalized.toLowerCase());
    if (!match || match.id === editingId) return null;
    return match;
  }, [usernameInput, existingByHandle, editingId]);

  const { batchNewEntries, batchExistingMatches } = useMemo(() => {
    const newList: ParsedBatchEntry[] = [];
    const dupMatches: Array<{ entry: ParsedBatchEntry; existing: UsernameItem }> = [];
    for (const entry of parsedBatch.entries) {
      const existing = existingByHandle.get(entry.username.toLowerCase());
      if (existing) {
        dupMatches.push({ entry, existing });
      } else {
        newList.push(entry);
      }
    }
    return { batchNewEntries: newList, batchExistingMatches: dupMatches };
  }, [parsedBatch.entries, existingByHandle]);

  const parsedQuickSold = useMemo(
    () => parseQuickSoldInput(quickSoldInput),
    [quickSoldInput]
  );

  const quickSoldPlan = useMemo(() => {
    const toMove: UsernameItem[] = [];
    const toCreate: string[] = [];
    const alreadySold: UsernameItem[] = [];

    for (const handle of parsedQuickSold.handles) {
      const existing = existingByHandle.get(handle.toLowerCase());
      if (!existing) {
        toCreate.push(handle);
      } else if (existing.status === 'sold') {
        alreadySold.push(existing);
      } else {
        toMove.push(existing);
      }
    }

    return { toMove, toCreate, alreadySold };
  }, [parsedQuickSold.handles, existingByHandle]);

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setErrorMsg(null);
    setWarningMsg(null);

    const cleanDesc = descriptionInput.trim().slice(0, MAX_DESCRIPTION_LEN);
    const cleanDate = keptDateInput.trim().slice(0, MAX_KEPT_DATE_LEN);
    const cleanPhoto = referencePhotoUrlInput.trim();
    if (cleanPhoto && !isSafeImageUrl(cleanPhoto)) {
      setErrorMsg(
        'Link foto tidak valid. Upload foto atau gunakan link diawali https:// (maks 250KB).'
      );
      return;
    }

    const cleanBuyerUsername =
      statusInput === 'sold'
        ? buyerUsernameInput.trim().slice(0, MAX_BUYER_USERNAME_LEN)
        : '';

    const rawPriceDigits = priceInput.replace(/[^0-9]/g, '');
    const hasDefaultPrice = askOwnerPriceInput || rawPriceDigits.length > 0;
    const defaultNumericPrice = askOwnerPriceInput ? 0 : Number(rawPriceDigits);

    if (
      !askOwnerPriceInput &&
      rawPriceDigits.length > 0 &&
      (!Number.isFinite(defaultNumericPrice) ||
        defaultNumericPrice < 0 ||
        defaultNumericPrice > MAX_PRICE)
    ) {
      setErrorMsg('Harga harus berupa angka valid (0 - 1.000.000.000).');
      return;
    }

    // Quick Sold batch mode (move existing usernames out of all categories into username sold, or create new sold entries)
    if (!editingId && inputMode === 'quick-sold') {
      if (parsedQuickSold.invalidTokens.length > 0) {
        setErrorMsg(
          `Format username tidak valid: ${parsedQuickSold.invalidTokens.slice(0, 3).join(', ')}. Hanya boleh huruf, angka, dan underscore.`
        );
        return;
      }

      if (parsedQuickSold.handles.length === 0) {
        setErrorMsg('Masukkan minimal 1 @username yang sudah sold.');
        return;
      }

      const totalOpsCount =
        quickSoldPlan.toMove.length + quickSoldPlan.toCreate.length;
      if (totalOpsCount === 0) {
        setWarningMsg(
          'Semua username tersebut sudah berada di folder username sold.'
        );
        return;
      }

      const soldBuyerClean = buyerUsernameInput
        .trim()
        .slice(0, MAX_BUYER_USERNAME_LEN);

      setBusy(true);
      try {
        type QuickSoldOp =
          | { kind: 'move'; item: UsernameItem }
          | { kind: 'create'; handle: string };

        const ops: QuickSoldOp[] = [
          ...quickSoldPlan.toMove.map((item) => ({
            kind: 'move' as const,
            item,
          })),
          ...quickSoldPlan.toCreate.map((handle) => ({
            kind: 'create' as const,
            handle,
          })),
        ];

        const chunkSize = 400;
        const baseTs = Date.now();
        for (let i = 0; i < ops.length; i += chunkSize) {
          const chunk = ops.slice(i, i + chunkSize);
          const batch = writeBatch(db);
          chunk.forEach((op, idx) => {
            if (op.kind === 'move') {
              batch.update(doc(db, 'usernames', op.item.id), {
                category: op.item.category,
                status: 'sold',
                availableForTrade: false,
                ...(soldBuyerClean
                  ? {
                      buyerUsername: soldBuyerClean,
                      buyerTagColor: buyerTagColorInput,
                    }
                  : {}),
                updatedAt: serverTimestamp(),
              });
            } else {
              const globalIndex = i + idx;
              const docId = `usn_${baseTs}_${globalIndex}_${Math.random().toString(36).slice(2, 6)}`;
              batch.set(doc(db, 'usernames', docId), {
                username: op.handle,
                category: 'uncommon',
                status: 'sold',
                price: 0,
                askOwnerPrice: false,
                availableForTrade: false,
                ...(soldBuyerClean
                  ? {
                      buyerUsername: soldBuyerClean,
                      buyerTagColor: buyerTagColorInput,
                    }
                  : {}),
                ownerUid: user.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          });
          await batch.commit();
        }

        const parts: string[] = [];
        if (quickSoldPlan.toMove.length > 0) {
          parts.push(
            `${quickSoldPlan.toMove.length} dipindah dari kategori ke username sold`
          );
        }
        if (quickSoldPlan.toCreate.length > 0) {
          parts.push(
            `${quickSoldPlan.toCreate.length} langsung masuk folder username sold`
          );
        }
        flashSuccess(
          `Berhasil (${parts.join(' · ')}). Harga ditampilkan sebagai "unknown price".`
        );
        if (quickSoldPlan.alreadySold.length > 0) {
          setWarningMsg(
            `${quickSoldPlan.alreadySold.length} username sudah berstatus sold sebelumnya dan dilewati.`
          );
        }
        resetUsernameForm();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'usernames');
      } finally {
        setBusy(false);
      }
      return;
    }

    // Batch creation mode (not active when editing an existing item)
    if (!editingId && inputMode === 'batch') {
      if (parsedBatch.invalidTokens.length > 0) {
        setErrorMsg(
          `Format username tidak valid: ${parsedBatch.invalidTokens.slice(0, 3).join(', ')}. Hanya boleh huruf, angka, dan underscore.`
        );
        return;
      }

      if (parsedBatch.entries.length === 0) {
        setErrorMsg('Masukkan minimal 1 @username di daftar input banyak.');
        return;
      }

      if (batchNewEntries.length === 0) {
        const preview = batchExistingMatches
          .slice(0, 4)
          .map(
            ({ existing }) =>
              `${existing.username} (${formatUsernamePrice(existing)} · ${existing.category})`
          )
          .join(', ');
        setErrorMsg(
          `Tidak ada username yang disimpan karena semuanya sudah pernah dimasukkan: ${preview}${batchExistingMatches.length > 4 ? ` (+${batchExistingMatches.length - 4} lainnya)` : ''}.`
        );
        return;
      }

      const needsDefaultPrice = batchNewEntries.some(
        (entry) => entry.priceOverride === undefined && !entry.askOwnerOverride
      );
      if (needsDefaultPrice && !hasDefaultPrice) {
        setErrorMsg(
          'Harga wajib diisi (atau tulis harga di sebelah masing-masing @username).'
        );
        return;
      }

      setBusy(true);
      try {
        const chunkSize = 400;
        const baseTs = Date.now();
        for (let i = 0; i < batchNewEntries.length; i += chunkSize) {
          const chunk = batchNewEntries.slice(i, i + chunkSize);
          const batch = writeBatch(db);
          chunk.forEach((entry, idx) => {
            const globalIndex = i + idx;
            const docId = `usn_${baseTs}_${globalIndex}_${Math.random().toString(36).slice(2, 6)}`;
            const ref = doc(db, 'usernames', docId);
            const resolvedAskOwner =
              entry.askOwnerOverride !== undefined
                ? entry.askOwnerOverride
                : askOwnerPriceInput;
            const resolvedPrice =
              entry.priceOverride !== undefined
                ? entry.priceOverride
                : defaultNumericPrice;

            batch.set(ref, {
              username: entry.username,
              category: categoryInput,
              status: statusInput,
              ...(cleanDesc ? { description: cleanDesc } : {}),
              ...(cleanDate ? { keptDate: cleanDate } : {}),
              price: resolvedAskOwner ? 0 : resolvedPrice,
              askOwnerPrice: resolvedAskOwner,
              availableForTrade: availableForTradeInput,
              ...(cleanBuyerUsername
                ? {
                    buyerUsername: cleanBuyerUsername,
                    buyerTagColor: buyerTagColorInput,
                  }
                : {}),
              ...(cleanPhoto ? { referencePhotoUrl: cleanPhoto } : {}),
              ownerUid: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }

        const skipParts: string[] = [];
        if (batchExistingMatches.length > 0) {
          const listText = batchExistingMatches
            .slice(0, 4)
            .map(
              ({ existing }) =>
                `${existing.username} (${formatUsernamePrice(existing)} · ${existing.category})`
            )
            .join(', ');
          skipParts.push(
            `${batchExistingMatches.length} sudah ada & dilewati: ${listText}${batchExistingMatches.length > 4 ? ` (+${batchExistingMatches.length - 4} lainnya)` : ''}`
          );
        }
        if (parsedBatch.duplicateInBatch.length > 0) {
          skipParts.push(
            `${parsedBatch.duplicateInBatch.length} ketik ganda otomatis dijadikan 1x (${parsedBatch.duplicateInBatch.slice(0, 4).join(', ')})`
          );
        }

        flashSuccess(
          `${batchNewEntries.length} username baru berhasil ditambahkan ke kategori "${categoryInput}".`
        );
        if (skipParts.length > 0) {
          setWarningMsg(
            `Otomatis dicegah dobel — ${skipParts.join(' | ')}.`
          );
        }
        resetUsernameForm();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'usernames');
      } finally {
        setBusy(false);
      }
      return;
    }

    // Single create or update mode
    let normalized = usernameInput.trim();
    if (normalized && !normalized.startsWith('@')) {
      normalized = '@' + normalized;
    }

    if (!USERNAME_REGEX.test(normalized) || normalized.length > MAX_USERNAME_LEN) {
      setErrorMsg(
        'Format username harus diawali @ dan hanya berisi huruf, angka, atau underscore (contoh: @kerocoo).'
      );
      return;
    }

    const duplicateItem = existingByHandle.get(normalized.toLowerCase());
    if (duplicateItem && duplicateItem.id !== editingId) {
      setErrorMsg(
        `Username ${duplicateItem.username} sudah pernah dimasukkan! Kategori: ${duplicateItem.category} · Harga: ${formatUsernamePrice(duplicateItem)} · Status: ${duplicateItem.status}. Tidak disimpan ganda.`
      );
      return;
    }

    if (!hasDefaultPrice) {
      setErrorMsg('Harga wajib diisi (atau pilih mode Ask Owner).');
      return;
    }

    setBusy(true);
    try {
      if (editingId) {
        const ref = doc(db, 'usernames', editingId);
        await updateDoc(ref, {
          username: normalized,
          category: categoryInput,
          status: statusInput,
          description: cleanDesc ? cleanDesc : deleteField(),
          keptDate: cleanDate ? cleanDate : deleteField(),
          price: defaultNumericPrice,
          askOwnerPrice: askOwnerPriceInput,
          availableForTrade: availableForTradeInput,
          buyerUsername: cleanBuyerUsername ? cleanBuyerUsername : deleteField(),
          buyerTagColor: cleanBuyerUsername ? buyerTagColorInput : deleteField(),
          referencePhotoUrl: cleanPhoto ? cleanPhoto : deleteField(),
          updatedAt: serverTimestamp(),
        });
        flashSuccess(`Username ${normalized} berhasil diperbarui.`);
      } else {
        const docId = `usn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const ref = doc(db, 'usernames', docId);
        await setDoc(ref, {
          username: normalized,
          category: categoryInput,
          status: statusInput,
          ...(cleanDesc ? { description: cleanDesc } : {}),
          ...(cleanDate ? { keptDate: cleanDate } : {}),
          price: defaultNumericPrice,
          askOwnerPrice: askOwnerPriceInput,
          availableForTrade: availableForTradeInput,
          ...(cleanBuyerUsername
            ? {
                buyerUsername: cleanBuyerUsername,
                buyerTagColor: buyerTagColorInput,
              }
            : {}),
          ...(cleanPhoto ? { referencePhotoUrl: cleanPhoto } : {}),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        flashSuccess(
          `Username ${normalized} otomatis masuk ke kategori "${categoryInput}".`
        );
      }
      resetUsernameForm();
    } catch (err) {
      handleFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `usernames/${editingId}` : 'usernames'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleEditClick = (item: UsernameItem) => {
    setEditingId(item.id);
    setInputMode('single');
    setUsernameInput(item.username);
    setCategoryInput(item.category);
    setStatusInput(item.status);
    setDescriptionInput(item.description || '');
    setKeptDateInput(item.keptDate && item.keptDate !== '-' ? item.keptDate : '');
    setPriceInput(String(item.price));
    setAskOwnerPriceInput(Boolean(item.askOwnerPrice));
    setAvailableForTradeInput(Boolean(item.availableForTrade));
    setBuyerUsernameInput(item.buyerUsername || '');
    setBuyerTagColorInput(
      isBuyerTagColor(item.buyerTagColor) ? item.buyerTagColor : 'pink'
    );
    setReferencePhotoUrlInput(item.referencePhotoUrl || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickStatus = async (item: UsernameItem, nextStatus: UsernameStatus) => {
    if (!isAdmin) return;
    const cleanBuyer = item.buyerUsername?.trim();
    const cleanDesc = item.description?.trim();
    const cleanKept = item.keptDate?.trim();
    const cleanPhoto = item.referencePhotoUrl?.trim();
    try {
      await updateDoc(doc(db, 'usernames', item.id), {
        username: item.username,
        category: item.category,
        status: nextStatus,
        ...(cleanDesc ? { description: cleanDesc } : {}),
        ...(cleanKept && cleanKept !== '-' ? { keptDate: cleanKept } : {}),
        price: item.price,
        askOwnerPrice: Boolean(item.askOwnerPrice),
        availableForTrade: nextStatus === 'sold' ? false : Boolean(item.availableForTrade),
        ...(cleanPhoto && isSafeImageUrl(cleanPhoto)
          ? { referencePhotoUrl: cleanPhoto }
          : {}),
        ...(nextStatus === 'sold' && cleanBuyer
          ? {
              buyerUsername: cleanBuyer,
              buyerTagColor: isBuyerTagColor(item.buyerTagColor)
                ? item.buyerTagColor
                : 'pink',
            }
          : {
              buyerUsername: deleteField(),
              buyerTagColor: deleteField(),
            }),
        updatedAt: serverTimestamp(),
      });
      flashSuccess(`Status ${item.username} diubah ke "${nextStatus}".`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `usernames/${item.id}`);
    }
  };

  const handleQuickTrade = async (item: UsernameItem) => {
    if (!isAdmin) return;
    const nextTrade = !item.availableForTrade;
    const cleanBuyer = item.buyerUsername?.trim();
    const cleanDesc = item.description?.trim();
    const cleanKept = item.keptDate?.trim();
    const cleanPhoto = item.referencePhotoUrl?.trim();
    try {
      await updateDoc(doc(db, 'usernames', item.id), {
        username: item.username,
        category: item.category,
        status: item.status,
        ...(cleanDesc ? { description: cleanDesc } : {}),
        ...(cleanKept && cleanKept !== '-' ? { keptDate: cleanKept } : {}),
        price: item.price,
        askOwnerPrice: Boolean(item.askOwnerPrice),
        availableForTrade: nextTrade,
        ...(cleanPhoto && isSafeImageUrl(cleanPhoto)
          ? { referencePhotoUrl: cleanPhoto }
          : {}),
        ...(item.status === 'sold' && cleanBuyer
          ? {
              buyerUsername: cleanBuyer,
              buyerTagColor: isBuyerTagColor(item.buyerTagColor)
                ? item.buyerTagColor
                : 'pink',
            }
          : {}),
        updatedAt: serverTimestamp(),
      });
      flashSuccess(
        nextTrade
          ? `${item.username} ditandai available untuk trade.`
          : `${item.username} dihapus dari daftar trade.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `usernames/${item.id}`);
    }
  };

  const handleDeleteUsername = async (item: UsernameItem) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'usernames', item.id));
      flashSuccess(`Username ${item.username} dihapus dari gallery.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `usernames/${item.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedSamples = async () => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      const samples: Array<{
        username: string;
        category: UsernameCategory;
        price: number;
        description: string;
      }> = [
        { username: '@velour', category: 'uncommon', price: 250000, description: 'username bersih, ready pindah' },
        { username: '@lullaby', category: 'uncommon', price: 300000, description: 'username bersih, rare word' },
        { username: '@kyrra', category: 'related girl', price: 150000, description: 'username bersih, cute name' },
        { username: '@kaelix', category: 'related boy', price: 150000, description: 'username bersih, clean boy' },
        { username: '@mourah', category: 'related BA', price: 200000, description: 'username bersih, cocok untuk BA' },
        { username: '@lumiere', category: 'bahasa lain', price: 220000, description: 'bahasa prancis, username bersih' },
      ];
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const id = `sample_${Date.now()}_${i}`;
        batch.set(doc(db, 'usernames', id), {
          username: s.username,
          category: s.category,
          status: 'available to buy',
          description: s.description,
          keptDate: getTodayFormatted(),
          price: s.price,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      flashSuccess('6 contoh username berhasil ditambahkan ke kategori!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'usernames');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10)
      .map((s) => s.slice(0, 300));

    if (steps.length === 0) {
      setErrorMsg('Isi minimal 1 langkah cara order.');
      return;
    }

    setBusy(true);
    try {
      const payload = {
        telegramAccountUrl: tgAccount.trim().slice(0, 200),
        telegramBotUrl: tgBot.trim().slice(0, 200),
        primaryBuyTarget: primaryTarget,
        testimonialUrl: testimonialUrl.trim().slice(0, 200),
        howToOrderSteps: steps,
        howToOrderNote: orderNote.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      };
      const ref = doc(db, 'storeConfig', 'main');
      if (hasStoreConfigDoc) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, payload);
      }
      flashSuccess('Pengaturan link Telegram & How To Order tersimpan.');
    } catch (err) {
      handleFirestoreError(
        err,
        hasStoreConfigDoc ? OperationType.UPDATE : OperationType.CREATE,
        'storeConfig/main'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdminCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!adminName.trim() || !adminTgUrl.trim()) {
      setErrorMsg('Nama admin dan link Telegram wajib diisi.');
      return;
    }

    setBusy(true);
    try {
      const id = `adm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'adminCards', id), {
        name: adminName.trim().slice(0, 80),
        role: (adminRole.trim() || 'ADMIN').slice(0, 40),
        photoUrl: adminPhoto.trim().slice(0, 500),
        verticalTag: (adminVerticalTag.trim() || 'KEROCOO').slice(0, 24),
        galleryHandle: adminGallery.trim().slice(0, 64),
        paymentChannel: adminPayment.trim().slice(0, 64),
        anotherHandle: '',
        botHandle: adminBot.trim().slice(0, 64),
        telegramUrl: adminTgUrl.trim().slice(0, 200),
        sortOrder: adminCards.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAdminName('');
      setAdminPhoto('');
      flashSuccess('Kartu admin baru berhasil ditambahkan.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'adminCards');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaultOwnerCard = async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'adminCards', DEFAULT_OWNER_CARD.id), {
        name: DEFAULT_OWNER_CARD.name,
        role: DEFAULT_OWNER_CARD.role,
        photoUrl: DEFAULT_OWNER_CARD.photoUrl || '',
        verticalTag: DEFAULT_OWNER_CARD.verticalTag,
        galleryHandle: DEFAULT_OWNER_CARD.galleryHandle || '',
        paymentChannel: DEFAULT_OWNER_CARD.paymentChannel || '',
        anotherHandle: DEFAULT_OWNER_CARD.anotherHandle || '',
        botHandle: DEFAULT_OWNER_CARD.botHandle || '',
        telegramUrl: DEFAULT_OWNER_CARD.telegramUrl,
        sortOrder: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      flashSuccess('Kartu Owner utama berhasil disimpan ke database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `adminCards/${DEFAULT_OWNER_CARD.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAdminCard = async (id: string) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'adminCards', id));
      flashSuccess('Kartu admin dihapus.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `adminCards/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const filteredUsernames = useMemo(() => {
    const byCategory =
      filterCategory === 'all'
        ? usernames
        : filterCategory === 'trade'
          ? usernames.filter((u) => u.availableForTrade && u.status !== 'sold')
          : filterCategory === 'sold'
            ? usernames.filter((u) => u.status === 'sold')
            : usernames.filter((u) => u.category === filterCategory && u.status !== 'sold');

    const needle = catalogSearch.trim().toLowerCase();
    if (!needle) return byCategory;

    const needleNoAt = needle.replace(/^@+/, '');
    return byCategory.filter((u) => {
      const handle = u.username.toLowerCase();
      const desc = (u.description || '').toLowerCase();
      const buyer = (u.buyerUsername || '').toLowerCase();
      const cat = u.category.toLowerCase();
      return (
        handle.includes(needle) ||
        (needleNoAt.length > 0 && handle.includes(needleNoAt)) ||
        desc.includes(needle) ||
        buyer.includes(needle) ||
        cat.includes(needle)
      );
    });
  }, [usernames, filterCategory, catalogSearch]);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 pb-12 pt-2 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-outline-green tracking-tight">
            PANEL KELOLA GALLERY
          </h2>
          <p className="text-sm text-white mt-0.5">
            Input username baru dan otomatis tampil di kolom katalog semua pengunjung.
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/95 hidden sm:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={signOutAccount}
              className="glass-pill px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        )}
      </div>

      {authLoading ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-white">
          Memeriksa sesi login...
        </div>
      ) : !user ? (
        <div className="glass-panel rounded-3xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h3 className="font-display-serif text-2xl font-bold text-white">
            Masuk Sebagai Owner
          </h3>
          <p className="text-sm text-white/95 leading-relaxed">
            Untuk menjaga agar pengunjung lain tidak bisa mengubah daftar username Anda, silakan login dengan akun Google owner ({OWNER_EMAIL}).
          </p>
          {errorMsg && (
            <p className="text-xs text-rose-100 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogin}
              className="glass-pill px-6 py-3 rounded-full text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Login dengan Google
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 rounded-full text-sm font-semibold text-white/95 hover:text-white cursor-pointer"
            >
              Kembali ke Gallery
            </button>
          </div>
        </div>
      ) : !isAdmin ? (
        <div className="glass-panel rounded-3xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h3 className="font-display-serif text-xl font-bold text-white">
            Akses Terbatas
          </h3>
          <p className="text-sm text-white/95">
            Akun <strong>{user.email}</strong> belum terdaftar sebagai admin gallery. Silakan masuk dengan akun owner <strong>{OWNER_EMAIL}</strong>.
          </p>
          <button
            type="button"
            onClick={signOutAccount}
            className="glass-pill px-6 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer"
          >
            Ganti Akun Google
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('usernames')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'usernames'
                  ? 'bg-[#729642] text-white shadow-md border border-white/40'
                  : 'glass-pill text-white'
              }`}
            >
              Kelola Username ({usernames.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#729642] text-white shadow-md border border-white/40'
                  : 'glass-pill text-white'
              }`}
            >
              Link Telegram & How To Order
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('loyalty')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'loyalty'
                  ? 'bg-[#729642] text-white shadow-md border border-white/40'
                  : 'glass-pill text-white'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Loyalty &amp; Hadiah</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admins')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'admins'
                  ? 'bg-[#729642] text-white shadow-md border border-white/40'
                  : 'glass-pill text-white'
              }`}
            >
              List Admin ({adminCards.length})
            </button>
          </div>

          {statusMsg && (
            <div className="rounded-2xl bg-[#36510b]/90 border border-[#a3d466]/50 px-4 py-3 text-sm font-medium text-[#f1ffe0] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {warningMsg && (
            <div className="rounded-2xl bg-amber-950/85 border border-amber-300/50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-100 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-200" />
                <span>{warningMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setWarningMsg(null)}
                aria-label="Tutup peringatan"
                className="text-amber-200 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl bg-rose-950/80 border border-rose-400/50 px-4 py-3 text-sm font-medium text-rose-100">
              {errorMsg}
            </div>
          )}

          {activeTab === 'usernames' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Form Input Username */}
              <form
                onSubmit={handleSaveUsername}
                className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-white">
                    {editingId ? 'Edit Username' : 'Input Username Baru'}
                  </h3>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetUsernameForm}
                      className="text-xs text-white/95 hover:text-white underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                {!editingId && (
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/30 border border-white/15">
                    <button
                      type="button"
                      onClick={() => setInputMode('single')}
                      className={`min-h-[36px] px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                        inputMode === 'single'
                          ? 'bg-[#729642] text-white shadow-sm'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      1 Username
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('batch')}
                      className={`min-h-[36px] px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        inputMode === 'batch'
                          ? 'bg-[#729642] text-white shadow-sm'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      <span>Banyak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('quick-sold')}
                      className={`min-h-[36px] px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        inputMode === 'quick-sold'
                          ? 'bg-rose-700 text-white shadow-sm border border-rose-300/40'
                          : 'text-rose-100/90 hover:text-white'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5 shrink-0" />
                      <span>Sudah Sold</span>
                    </button>
                  </div>
                )}

                {!editingId && inputMode === 'quick-sold' ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-rose-950/55 border border-rose-300/40 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-rose-100">
                          Enter @username yang Sudah Sold (Bisa Banyak)
                        </label>
                        <span className="text-[11px] font-bold text-[#fff7d1] tabular-nums">
                          {quickSoldPlan.toMove.length + quickSoldPlan.toCreate.length} siap diproses
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        value={quickSoldInput}
                        onChange={(e) => setQuickSoldInput(e.target.value)}
                        placeholder={'@contoh1 @contoh2\natau enter per baris:\n@contoh3\n@contoh4'}
                        className="w-full rounded-xl bg-black/30 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/65 focus:outline-none focus:border-white leading-relaxed"
                      />
                      <p className="text-[11px] text-white/90 leading-snug">
                        Otomatis dihapus dari semua kategori & langsung masuk folder <strong>username sold</strong> dengan harga <strong className="italic text-[#fff7d1]">unknown price</strong>.
                      </p>

                      {parsedQuickSold.invalidTokens.length > 0 && (
                        <p className="text-[11px] text-rose-200 font-semibold">
                          Format kurang tepat: {parsedQuickSold.invalidTokens.slice(0, 3).join(', ')}
                        </p>
                      )}

                      {parsedQuickSold.handles.length > 0 && (
                        <div className="rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white/95 max-h-32 overflow-y-auto space-y-1">
                          {quickSoldPlan.toMove.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="font-bold truncate">{item.username}</span>
                              <span className="text-[11px] text-[#d8ff9f] font-semibold shrink-0">
                                {item.category} → username sold
                              </span>
                            </div>
                          ))}
                          {quickSoldPlan.toCreate.map((handle) => (
                            <div
                              key={handle}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="font-bold truncate">{handle}</span>
                              <span className="text-[11px] text-[#fff7d1] font-semibold shrink-0">
                                Baru → username sold
                              </span>
                            </div>
                          ))}
                          {quickSoldPlan.alreadySold.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 opacity-75"
                            >
                              <span className="font-bold truncate line-through">
                                {item.username}
                              </span>
                              <span className="text-[11px] text-white/80 shrink-0">
                                Sudah di sold
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Optional Buyer Tag for Quick Sold */}
                    <div className="rounded-2xl bg-black/25 border border-white/25 p-3.5 space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-xs font-semibold text-white">
                            Tag Username Pembeli (Opsional)
                          </label>
                          <span className="text-[11px] text-white/80">
                            Tidak wajib diisi
                          </span>
                        </div>
                        <input
                          type="text"
                          maxLength={MAX_BUYER_USERNAME_LEN}
                          value={buyerUsernameInput}
                          onChange={(e) => setBuyerUsernameInput(e.target.value)}
                          placeholder="contoh: @pembeli (kosongkan jika tanpa tag)"
                          className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">
                            Pilih Warna Tag Pembeli
                          </span>
                          {buyerUsernameInput.trim() && (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${BUYER_TAG_STYLES[buyerTagColorInput].badgeClass}`}
                            >
                              {buyerUsernameInput.trim()}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {BUYER_TAG_COLORS.map((colorKey) => {
                            const style = BUYER_TAG_STYLES[colorKey];
                            const isSelected = buyerTagColorInput === colorKey;
                            return (
                              <button
                                key={colorKey}
                                type="button"
                                onClick={() => setBuyerTagColorInput(colorKey)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#729642] border-white text-white shadow-sm scale-[1.03]'
                                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-white/95'
                                }`}
                              >
                                <span
                                  className={`w-3 h-3 rounded-full border shrink-0 ${style.swatchClass}`}
                                />
                                <span>{style.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[46px] rounded-full bg-rose-700 hover:bg-rose-600 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg border border-rose-300/35 transition-colors cursor-pointer"
                    >
                      <Tag className="w-4 h-4" />
                      <span>
                        {busy
                          ? 'Memindahkan ke Sold...'
                          : `Masukkan ${quickSoldPlan.toMove.length + quickSoldPlan.toCreate.length || ''} Username ke Sold`.trim()}
                      </span>
                    </button>
                  </div>
                ) : (
                  <>
                {!editingId && inputMode === 'batch' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-white">
                        Daftar @username (Wajib)
                      </label>
                      <span className="text-[11px] font-semibold text-[#f3ffd8] tabular-nums">
                        {batchNewEntries.length} baru siap simpan
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      value={batchUsernamesInput}
                      onChange={(e) => setBatchUsernamesInput(e.target.value)}
                      placeholder={'@contoh1\n@contoh2\n@contoh3 200k (bisa tambah harga di samping)'}
                      className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/65 focus:outline-none focus:border-white leading-relaxed"
                    />
                    <p className="text-[11px] text-white/85 leading-snug">
                      Tulis 1 username per baris (atau pisahkan koma/spasi). Harga bisa memakai kotak Harga di bawah atau ditulis langsung per baris (misal: <span className="font-mono-num">@usn 150k</span>). Username yang sama otomatis tidak masuk dua kali.
                    </p>
                    {(batchExistingMatches.length > 0 ||
                      parsedBatch.duplicateInBatch.length > 0) && (
                      <div className="rounded-xl bg-amber-950/80 border border-amber-300/45 px-3 py-2.5 text-xs text-amber-100 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Username duplikat terdeteksi (otomatis dilewati)</span>
                        </div>
                        {batchExistingMatches.slice(0, 6).map(({ existing }) => (
                          <p key={existing.id} className="leading-snug">
                            <span className="font-bold text-white">{existing.username}</span>{' '}
                            sudah pernah dimasukkan ({existing.category} ·{' '}
                            <span className="font-mono-num font-bold text-amber-200">
                              {formatUsernamePrice(existing)}
                            </span>{' '}
                            · {existing.status})
                          </p>
                        ))}
                        {batchExistingMatches.length > 6 && (
                          <p className="text-[11px] text-amber-200">
                            +{batchExistingMatches.length - 6} username lainnya sudah ada di katalog
                          </p>
                        )}
                        {parsedBatch.duplicateInBatch.length > 0 && (
                          <p className="leading-snug text-amber-100">
                            Ketik dobel di daftar ini (disimpan 1x):{' '}
                            <span className="font-bold text-white">
                              {parsedBatch.duplicateInBatch.slice(0, 5).join(', ')}
                            </span>
                            {parsedBatch.duplicateInBatch.length > 5
                              ? ` (+${parsedBatch.duplicateInBatch.length - 5})`
                              : ''}
                          </p>
                        )}
                      </div>
                    )}
                    {parsedBatch.entries.length > 0 && (
                      <div className="rounded-xl bg-black/25 border border-white/15 px-3 py-2 text-xs text-white/95 max-h-28 overflow-y-auto space-y-1">
                        {parsedBatch.entries.slice(0, 12).map((entry) => {
                          const existing = existingByHandle.get(
                            entry.username.toLowerCase()
                          );
                          return (
                            <div
                              key={entry.username}
                              className="flex items-center justify-between gap-2"
                            >
                              <span
                                className={`font-bold truncate ${
                                  existing ? 'line-through text-amber-200/80' : ''
                                }`}
                              >
                                {entry.username}
                              </span>
                              <span
                                className={`font-mono-num text-[11px] shrink-0 ${
                                  existing ? 'text-amber-200 font-semibold' : 'text-[#f3ffd8]'
                                }`}
                              >
                                {existing
                                  ? `Sudah ada · ${formatUsernamePrice(existing)}`
                                  : entry.askOwnerOverride
                                    ? 'Ask Owner'
                                    : entry.priceOverride !== undefined
                                      ? formatRupiah(entry.priceOverride)
                                      : askOwnerPriceInput
                                        ? 'Ask Owner'
                                        : priceInput.trim()
                                          ? formatRupiah(
                                              Number(priceInput.replace(/[^0-9]/g, '')) || 0
                                            )
                                          : 'Pakai harga utama'}
                              </span>
                            </div>
                          );
                        })}
                        {parsedBatch.entries.length > 12 && (
                          <p className="text-[11px] text-white/75">
                            +{parsedBatch.entries.length - 12} username lainnya
                          </p>
                        )}
                      </div>
                    )}
                    {parsedBatch.invalidTokens.length > 0 && (
                      <p className="text-[11px] text-rose-200 font-semibold">
                        Format kurang tepat: {parsedBatch.invalidTokens.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-white">
                      Username Telegram (Wajib)
                    </label>
                    <input
                      type="text"
                      required={editingId !== null || inputMode === 'single'}
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="@contohusn"
                      className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75 focus:outline-none focus:border-white"
                    />
                    {singleDuplicateMatch && (
                      <div className="rounded-xl bg-amber-950/80 border border-amber-300/50 px-3 py-2.5 text-xs text-amber-100 space-y-1.5">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-200" />
                          <div className="leading-snug">
                            <p className="font-bold text-white">
                              {singleDuplicateMatch.username} sudah pernah dimasukkan!
                            </p>
                            <p className="text-amber-100 mt-0.5">
                              Kategori: <span className="font-semibold">{singleDuplicateMatch.category}</span> · Harga:{' '}
                              <span className="font-mono-num font-bold text-amber-200">
                                {formatUsernamePrice(singleDuplicateMatch)}
                              </span>{' '}
                              · Status: {singleDuplicateMatch.status}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEditClick(singleDuplicateMatch)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-200/20 hover:bg-amber-200/30 border border-amber-200/40 text-[11px] font-bold text-amber-100 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit Data yang Sudah Ada</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-white">
                      Kategori Jenis
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) =>
                        setCategoryInput(e.target.value as UsernameCategory)
                      }
                      className="w-full rounded-xl bg-[#253b16] border border-white/25 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                    >
                      {USERNAME_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-white">
                      Status
                    </label>
                    <select
                      value={statusInput}
                      onChange={(e) =>
                        setStatusInput(e.target.value as UsernameStatus)
                      }
                      className="w-full rounded-xl bg-[#253b16] border border-white/25 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                    >
                      {USERNAME_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {statusInput === 'sold' && (
                  <div className="rounded-2xl bg-black/25 border border-white/25 p-3.5 space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold text-white">
                          Tag Username Pembeli (Opsional)
                        </label>
                        <span className="text-[11px] text-white/80">
                          Tidak wajib diisi
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={MAX_BUYER_USERNAME_LEN}
                        value={buyerUsernameInput}
                        onChange={(e) => setBuyerUsernameInput(e.target.value)}
                        placeholder="contoh: @pembeli (kosongkan jika tanpa tag)"
                        className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          Pilih Warna Tag Pembeli
                        </span>
                        {buyerUsernameInput.trim() && (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${BUYER_TAG_STYLES[buyerTagColorInput].badgeClass}`}
                          >
                            {buyerUsernameInput.trim()}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {BUYER_TAG_COLORS.map((colorKey) => {
                          const style = BUYER_TAG_STYLES[colorKey];
                          const isSelected = buyerTagColorInput === colorKey;
                          return (
                            <button
                              key={colorKey}
                              type="button"
                              onClick={() => setBuyerTagColorInput(colorKey)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#729642] border-white text-white shadow-sm scale-[1.03]'
                                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white/95'
                              }`}
                            >
                              <span
                                className={`w-3 h-3 rounded-full border shrink-0 ${style.swatchClass}`}
                              />
                              <span>{style.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-white">
                        Harga (Wajib)
                      </label>
                      <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-black/30 border border-white/15">
                        <button
                          type="button"
                          onClick={() => setAskOwnerPriceInput(false)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                            !askOwnerPriceInput
                              ? 'bg-[#729642] text-white'
                              : 'text-white/90 hover:text-white'
                          }`}
                        >
                          Nominal (Rp)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAskOwnerPriceInput(true)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                            askOwnerPriceInput
                              ? 'bg-[#729642] text-white'
                              : 'text-white/90 hover:text-white'
                          }`}
                        >
                          Ask Owner
                        </button>
                      </div>
                    </div>

                    {askOwnerPriceInput ? (
                      <div className="w-full rounded-xl bg-white/10 border border-[#a3d466]/50 px-3.5 py-2.5 text-sm font-semibold text-[#f7ffe8]">
                        Ask Owner — harga disembunyikan (buyer diarahkan ke bot / personal chat)
                      </div>
                    ) : (
                      <input
                        type="number"
                        min={0}
                        max={MAX_PRICE}
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        placeholder={
                          inputMode === 'batch'
                            ? 'contoh: 150000 (default untuk daftar tanpa harga)'
                            : 'contoh: 150000'
                        }
                        className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75 font-mono-num focus:outline-none focus:border-white"
                      />
                    )}
                  </div>

                  <KeptDateCalendarPicker
                    value={keptDateInput}
                    onChange={setKeptDateInput}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-white">
                      Keterangan (Opsional)
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {DESCRIPTION_PRESETS.map((preset) => {
                        const isActive =
                          descriptionInput.trim().toLowerCase() === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDescriptionInput(preset)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#729642] border-white/50 text-white'
                                : 'bg-white/10 hover:bg-white/20 border-white/25 text-white'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={MAX_DESCRIPTION_LEN}
                    value={descriptionInput}
                    onChange={(e) => setDescriptionInput(e.target.value)}
                    placeholder="Opsional: username bersih / based on karakter / available nego"
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/70 focus:outline-none focus:border-white resize-none"
                  />
                </div>

                {/* Optional Reference Photo */}
                <div className="rounded-2xl bg-black/25 border border-white/20 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      Foto Referensi (Opsional)
                    </span>
                    <span className="text-[11px] text-white/80">
                      Tidak wajib diisi
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#729642] hover:bg-[#82aa4c] text-white text-xs font-bold cursor-pointer transition-colors">
                      <ImagePlus className="w-4 h-4" />
                      <span>{photoProcessing ? 'Memproses...' : 'Pilih Foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={photoProcessing}
                        onChange={handlePhotoFileUpload}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      maxLength={MAX_REFERENCE_PHOTO_LEN}
                      value={
                        referencePhotoUrlInput.startsWith('data:image/')
                          ? ''
                          : referencePhotoUrlInput
                      }
                      onChange={(e) => setReferencePhotoUrlInput(e.target.value)}
                      placeholder="atau tempel link foto https://..."
                      className="flex-1 min-w-[160px] rounded-xl bg-white/10 border border-white/25 px-3 py-2 text-xs text-white placeholder-white/65 focus:outline-none focus:border-white"
                    />
                  </div>

                  {referencePhotoUrlInput && isSafeImageUrl(referencePhotoUrlInput) && (
                    <div className="flex items-center gap-3 pt-1">
                      <img
                        src={referencePhotoUrlInput}
                        alt="Pratinjau foto referensi"
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover border border-white/35 bg-black/30 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[11px] text-[#f3ffd8] font-semibold">
                          Foto siap ditampilkan di keterangan username.
                        </p>
                        <button
                          type="button"
                          onClick={() => setReferencePhotoUrlInput('')}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-200 hover:text-rose-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Hapus Foto</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Available untuk Trade
                    </p>
                    <p className="text-[11px] text-white/90">
                      Tampilkan di menu filter tombol trade
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-black/30 border border-white/15 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAvailableForTradeInput(false)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        !availableForTradeInput
                          ? 'bg-white/20 text-white'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      Tidak
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvailableForTradeInput(true)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        availableForTradeInput
                          ? 'bg-[#729642] text-white'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      Ya, Trade
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy || photoProcessing}
                  className="w-full min-h-[46px] rounded-full bg-[#729642] hover:bg-[#82aa4c] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>
                    {busy
                      ? 'Menyimpan...'
                      : editingId
                        ? 'Simpan Perubahan'
                        : inputMode === 'batch'
                          ? `Simpan ${batchNewEntries.length || ''} Username Baru`.trim()
                          : 'Simpan ke Gallery'}
                  </span>
                </button>

                {usernames.length === 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSeedSamples}
                    className="w-full min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/25 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Isi 6 Contoh Username Awal</span>
                  </button>
                )}
                  </>
                )}
              </form>

              {/* List Existing Usernames */}
              <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-white">
                    Daftar Username di Katalog
                  </h3>
                  <select
                    value={filterCategory}
                    onChange={(e) =>
                      setFilterCategory(
                        e.target.value as 'all' | 'trade' | 'sold' | UsernameCategory
                      )
                    }
                    className="rounded-xl bg-[#253b16] border border-white/25 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value="all">Semua Kategori ({usernames.length})</option>
                    <option value="trade">
                      Available Trade ({usernames.filter((u) => u.availableForTrade && u.status !== 'sold').length})
                    </option>
                    <option value="sold">
                      Sold Out ({usernames.filter((u) => u.status === 'sold').length})
                    </option>
                    {USERNAME_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c} ({usernames.filter((u) => u.category === c && u.status !== 'sold').length})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search bar for owner catalog */}
                <div className="space-y-1.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-white/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Cari @username, keterangan, kategori, atau pembeli..."
                      className="w-full rounded-xl bg-black/25 border border-white/25 pl-10 pr-9 py-2 text-xs sm:text-sm text-white placeholder-white/70 focus:outline-none focus:border-white"
                    />
                    {catalogSearch && (
                      <button
                        type="button"
                        onClick={() => setCatalogSearch('')}
                        aria-label="Hapus pencarian"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {catalogSearch.trim() && (
                    <p className="text-[11px] text-[#f3ffd8] font-medium tabular-nums">
                      Menampilkan {filteredUsernames.length} hasil untuk &ldquo;{catalogSearch.trim()}&rdquo;
                    </p>
                  )}
                </div>

                {filteredUsernames.length === 0 ? (
                  <div className="py-8 text-center space-y-2.5">
                    <p className="text-sm text-white/95">
                      {catalogSearch.trim()
                        ? `Tidak ada username yang cocok dengan "${catalogSearch.trim()}".`
                        : 'Belum ada username di kategori ini. Tambahkan lewat form di samping.'}
                    </p>
                    {catalogSearch.trim() && (
                      <button
                        type="button"
                        onClick={() => setCatalogSearch('')}
                        className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white cursor-pointer"
                      >
                        Reset Pencarian
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-white/15 max-h-[540px] overflow-y-auto pr-1">
                    {filteredUsernames.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white text-sm sm:text-base">
                              {item.username}
                            </span>
                            <span className="text-xs text-white/90">
                              {item.category} · {item.status}
                              {item.availableForTrade ? ' · open trade' : ''}
                            </span>
                            {item.status === 'sold' && item.buyerUsername?.trim() && (
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                  BUYER_TAG_STYLES[
                                    isBuyerTagColor(item.buyerTagColor)
                                      ? item.buyerTagColor
                                      : 'pink'
                                  ].badgeClass
                                }`}
                              >
                                {item.buyerUsername.trim()}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-white/95 mt-0.5 font-mono-num">
                            {item.status === 'sold'
                              ? 'Sold Out · unknown price'
                              : formatUsernamePrice(item)}
                            {item.keptDate && item.keptDate !== '-'
                              ? ` · Keep: ${item.keptDate}`
                              : ''}
                            {item.referencePhotoUrl ? ' · ada foto' : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleQuickTrade(item)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                              item.availableForTrade
                                ? 'bg-[#729642] text-white'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {item.availableForTrade ? 'Trade On' : '+ Trade'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickStatus(
                                item,
                                item.status === 'available to buy'
                                  ? 'sold'
                                  : 'available to buy'
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
                          >
                            {item.status === 'available to buy'
                              ? 'Tandai Sold'
                              : 'Set Available'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditClick(item)}
                            aria-label={`Edit ${item.username}`}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUsername(item)}
                            aria-label={`Hapus ${item.username}`}
                            className="p-2 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 text-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="glass-panel rounded-3xl p-6 max-w-2xl space-y-4"
            >
              <h3 className="text-lg font-bold text-white">
                Pengaturan Telegram & How To Order
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-white">
                    Link Akun Telegram Owner
                  </label>
                  <input
                    type="text"
                    required
                    value={tgAccount}
                    onChange={(e) => setTgAccount(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-white">
                    Link Bot Order Telegram
                  </label>
                  <input
                    type="text"
                    required
                    value={tgBot}
                    onChange={(e) => setTgBot(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-white">
                    Tujuan Utama Tombol "Beli Sekarang"
                  </label>
                  <select
                    value={primaryTarget}
                    onChange={(e) =>
                      setPrimaryTarget(e.target.value as 'account' | 'bot')
                    }
                    className="w-full rounded-xl bg-[#253b16] border border-white/25 px-3 py-2.5 text-sm text-white"
                  >
                    <option value="account">Akun Telegram (t.me/duckLingy)</option>
                    <option value="bot">Bot Telegram (@payusnbot)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-white">
                    Link Channel Testimoni
                  </label>
                  <input
                    type="text"
                    required
                    value={testimonialUrl}
                    onChange={(e) => setTestimonialUrl(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-white">
                  Langkah How To Order (1 baris = 1 langkah, maks 10 baris)
                </label>
                <textarea
                  rows={5}
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-white">
                  Catatan Tambahan Order
                </label>
                <textarea
                  rows={2}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-6 rounded-full bg-[#729642] hover:bg-[#82aa4c] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{busy ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
              </button>
            </form>
          )}

          {activeTab === 'admins' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddAdminCard}
                className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-3.5"
              >
                <h3 className="text-lg font-bold text-white">
                  Tambah Kartu Admin
                </h3>
                <input
                  type="text"
                  required
                  placeholder="Nama Admin (misal: yew cyrene)"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Role (OWNER / ADMIN)"
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                  />
                  <input
                    type="text"
                    placeholder="Teks Vertikal (DUCKLINGY)"
                    value={adminVerticalTag}
                    onChange={(e) => setAdminVerticalTag(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Link Telegram (https://t.me/duckLingy)"
                  value={adminTgUrl}
                  onChange={(e) => setAdminTgUrl(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Gallery (@kerocoo)"
                    value={adminGallery}
                    onChange={(e) => setAdminGallery(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                  />
                  <input
                    type="text"
                    placeholder="Ch Payment (@mourah)"
                    value={adminPayment}
                    onChange={(e) => setAdminPayment(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Bot Handle (@payusnbot)"
                  value={adminBot}
                  onChange={(e) => setAdminBot(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                />
                <input
                  type="text"
                  placeholder="URL Foto Profil (opsional)"
                  value={adminPhoto}
                  onChange={(e) => setAdminPhoto(e.target.value)}
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/75"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[44px] rounded-full bg-[#729642] hover:bg-[#82aa4c] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah Admin</span>
                </button>
                {adminCards.length === 0 && (
                  <button
                    type="button"
                    onClick={handleSeedDefaultOwnerCard}
                    className="w-full min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 cursor-pointer"
                  >
                    Simpan Kartu Owner Default ke Database
                  </button>
                )}
              </form>

              <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
                <h3 className="text-lg font-bold text-white">
                  Daftar Admin Aktif
                </h3>
                {adminCards.length === 0 ? (
                  <p className="text-sm text-white/95">
                    Saat ini menampilkan kartu owner bawaan (@duckLingy / yew cyrene). Tambahkan admin lain jika ada.
                  </p>
                ) : (
                  <div className="divide-y divide-white/15">
                    {adminCards.map((adm) => (
                      <div
                        key={adm.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-bold text-white text-sm">
                            {adm.name} · {adm.role}
                          </p>
                          <p className="text-xs text-white/95">{adm.telegramUrl}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAdminCard(adm.id)}
                          className="p-2 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 text-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'loyalty' && (
            <OwnerLoyaltyTab
              onFlashSuccess={flashSuccess}
              onError={setErrorMsg}
            />
          )}
        </div>
      )}
    </div>
  );
}
