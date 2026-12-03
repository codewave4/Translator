/* ============================================================
   لایهٔ ذخیره‌سازی امن روی localStorage
   همهٔ نوشتن‌ها از اینجا می‌گذرند تا خطای سهمیه/حالت خصوصی
   بی‌صدا بلعیده نشود: اولین خطای هر نشست به شنونده‌ها خبر می‌رسد
   تا کاربر یک‌بار مطلع شود ذخیره‌سازی روی این دستگاه کار نمی‌کند.
   ============================================================ */

type StorageFailureListener = () => void;

const listeners = new Set<StorageFailureListener>();
let failureNotified = false;

/** ثبت شنوندهٔ خطای ذخیره‌سازی؛ تابع لغو اشتراک برمی‌گرداند. */
export function onStorageFailure(fn: StorageFailureListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function reportFailure() {
  if (failureNotified) return;
  failureNotified = true;
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* شنوندهٔ خراب نباید بقیه را متوقف کند */
    }
  });
}

/** نوشتن امن؛ false یعنی ذخیره نشد (سهمیه پر / حالت خصوصی / …). */
export function writeLS(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    reportFailure();
    return false;
  }
}

/** خواندن امن؛ null یعنی کلید نیست یا خواندن ممکن نیست. */
export function readLS(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** حذف امن کلید. */
export function removeLS(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* نادیده‌گرفتن امن است */
  }
}
