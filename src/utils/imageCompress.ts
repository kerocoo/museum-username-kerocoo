import { MAX_REFERENCE_PHOTO_LEN } from '../types';

const SAFE_IMAGE_URL_REGEX =
  /^(https?:\/\/|\.?\/assets\/|data:image\/(jpeg|jpg|png|webp|gif);base64,)/i;

export function isSafeImageUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > MAX_REFERENCE_PHOTO_LEN) return false;
  return SAFE_IMAGE_URL_REGEX.test(trimmed);
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Format file gambar tidak valid.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membuka file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an uploaded image file so it fits comfortably inside Firestore's
 * document budget while preserving crisp visual clarity for reference previews.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih file gambar (JPG, PNG, atau WebP).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const maxTargetLength = 195_000;
  const attempts: Array<{ maxDim: number; quality: number }> = [
    { maxDim: 640, quality: 0.82 },
    { maxDim: 520, quality: 0.74 },
    { maxDim: 420, quality: 0.66 },
    { maxDim: 340, quality: 0.56 },
    { maxDim: 280, quality: 0.48 },
  ];

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }

  for (const { maxDim, quality } of attempts) {
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp;base64,') && webp.length <= maxTargetLength) {
      return webp;
    }

    const jpeg = canvas.toDataURL('image/jpeg', quality);
    if (jpeg.length <= maxTargetLength) {
      return jpeg;
    }
  }

  throw new Error('Ukuran gambar terlalu besar. Pilih foto dengan ukuran lebih kecil.');
}
