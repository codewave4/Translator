/* ============================================================
   فونت‌های دلخواه کاربر — هر فایل فونت در IndexedDB همین مرورگر
   می‌ماند و با FontFace API روی کل برنامه اعمال می‌شود (بدون سرور).
   هر فونت اسم دلخواه کاربر و خانوادهٔ یکتای خودش را دارد.
   ============================================================ */
import { readLS, writeLS } from "./storage";

export interface CustomFontMeta {
  id: string;
  /** اسم دلخواهی که کاربر برای فونت انتخاب کرده */
  name: string;
  fileName: string;
  size: number;
}

const DB_NAME = "salam-custom-font";
const STORE = "files";
const LIST_KEY = "salam-custom-fonts-v1";

export const fontFamilyFor = (id: string) => `SalamCustom-${id}`;

const faces = new Map<string, FontFace>();

export function listCustomFonts(): CustomFontMeta[] {
  try {
    const raw = readLS(LIST_KEY);
    if (!raw) return [];
    const v = JSON.parse(raw) as CustomFontMeta[];
    return Array.isArray(v)
      ? v.filter((f) => f && typeof f.id === "string" && typeof f.name === "string")
      : [];
  } catch {
    return [];
  }
}

function saveList(list: CustomFontMeta[]): void {
  writeLS(LIST_KEY, JSON.stringify(list));
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbRun<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = run(tx.objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function registerFace(id: string, data: ArrayBuffer): Promise<void> {
  const face = new FontFace(fontFamilyFor(id), data);
  await face.load();
  const old = faces.get(id);
  if (old) {
    try {
      document.fonts.delete(old);
    } catch {
      /* مهم نیست */
    }
  }
  faces.set(id, face);
  document.fonts.add(face);
}

/** همهٔ فونت‌های ذخیره‌شده را ثبت می‌کند (شروع برنامه) تا هم نمونهٔ هر ردیف درست دیده شود، هم فونت فعال آماده باشد */
export async function registerAllCustomFonts(): Promise<void> {
  for (const meta of listCustomFonts()) {
    try {
      const data = await idbRun<ArrayBuffer | undefined>("readonly", (s) => s.get(meta.id));
      if (data) await registerFace(meta.id, data);
    } catch {
      /* فونت خراب رد می‌شود؛ بقیه سالم می‌مانند */
    }
  }
}

/** فایل را به‌عنوان فونت اعتبارسنجی می‌کند؛ فونت نباشد خطا می‌دهد */
export async function assertValidFont(data: ArrayBuffer): Promise<void> {
  const probe = new FontFace("SalamProbe", data);
  await probe.load();
}

/** فونت تازه را ذخیره و ثبت می‌کند و متادیتایش را برمی‌گرداند */
export async function addCustomFont(
  data: ArrayBuffer,
  name: string,
  fileName: string,
  size: number
): Promise<CustomFontMeta> {
  const id = `f${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
  await registerFace(id, data); // فونتِ نامعتبر همین‌جا خطا می‌دهد و چیزی ذخیره نمی‌شود
  await idbRun("readwrite", (s) => s.put(data, id));
  const meta: CustomFontMeta = { id, name, fileName, size };
  saveList([...listCustomFonts(), meta]);
  return meta;
}

export async function deleteCustomFont(id: string): Promise<void> {
  const face = faces.get(id);
  if (face) {
    try {
      document.fonts.delete(face);
    } catch {
      /* مهم نیست */
    }
    faces.delete(id);
  }
  saveList(listCustomFonts().filter((f) => f.id !== id));
  try {
    await idbRun("readwrite", (s) => s.delete(id));
  } catch {
    /* متا حذف شد؛ رکورد یتیم هم دیگر خوانده نمی‌شود */
  }
}
