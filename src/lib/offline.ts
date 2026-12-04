/* ترجمهٔ آفلاین داخل اپ اندروید: پل به پلاگین بومی OfflineTranslate که با
   ML Kit گوگل روی خود گوشی ترجمه می‌کند. در نسخهٔ وب هیچ‌کدام از این‌ها
   فعال نیست (موتور آفلاین فقط داخل اپ نشان داده می‌شود). */
import { Capacitor, registerPlugin } from "@capacitor/core";

interface OfflineTranslatePlugin {
  isModelDownloaded(options: { src: string; tgt: string }): Promise<{ downloaded: boolean }>;
  downloadModel(options: { src: string; tgt: string }): Promise<void>;
  translate(options: { text: string; src: string; tgt: string }): Promise<{ text: string }>;
  isLanguageDownloaded(options: { lang: string }): Promise<{ downloaded: boolean }>;
  downloadLanguage(options: { lang: string }): Promise<void>;
  deleteLanguage(options: { lang: string }): Promise<void>;
}

const Native = registerPlugin<OfflineTranslatePlugin>("OfflineTranslate");

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

/* زبان‌هایی که ML Kit دارد (۲۴ زبان از ۲۸ زبان برنامه)؛ پشتو، کردی،
   آذربایجانی و تاجیکی در ML Kit نیستند و آفلاین پشتیبانی نمی‌شوند. */
const MLKIT_LANGS = new Set([
  "fa", "en", "ar", "tr", "fr", "de", "es", "it", "ru", "zh", "ja", "ko",
  "hi", "pt", "nl", "sv", "pl", "uk", "id", "ms", "th", "vi", "ur", "bn",
]);

export const offlineSupported = (code: string): boolean => MLKIT_LANGS.has(code);

const readyPairs = new Set<string>();

/** اگر بستهٔ زبان روی گوشی نیست و اینترنت هست، دانلودش می‌کند.
 *  true یعنی مدل آماده است؛ false یعنی مدل نیست و اینترنت هم نیست. */
export async function ensureOfflineModel(
  src: string,
  tgt: string,
  onDownloadStart?: () => void
): Promise<boolean> {
  const key = `${src}>${tgt}`;
  if (readyPairs.has(key)) return true;
  const { downloaded } = await Native.isModelDownloaded({ src, tgt });
  if (downloaded) {
    readyPairs.add(key);
    return true;
  }
  if (!navigator.onLine) return false;
  onDownloadStart?.();
  await Native.downloadModel({ src, tgt });
  readyPairs.add(key);
  return true;
}

/** مدیریت بسته‌های زبان در تنظیمات اپ: بستهٔ هر زبان جداست و از همان‌جا
 *  دانلود یا حذف می‌شود (فهرست زبان‌ها همان MLKIT_LANGS است). */
export async function isLanguageDownloaded(code: string): Promise<boolean> {
  const { downloaded } = await Native.isLanguageDownloaded({ lang: code });
  return downloaded;
}

export async function downloadLanguageModel(code: string): Promise<void> {
  await Native.downloadLanguage({ lang: code });
}

export async function deleteLanguageModel(code: string): Promise<void> {
  await Native.deleteLanguage({ lang: code });
}

export async function offlineTranslateChunk(
  text: string,
  src: string,
  tgt: string
): Promise<string> {
  const { text: out } = await Native.translate({ text, src, tgt });
  return out;
}
