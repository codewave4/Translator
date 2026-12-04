/* ============================================================
   ترجیحات ظاهری برنامه (قلم، اندازه، تم) — یک کلید واحد در localStorage
   ============================================================ */
import { readLS, writeLS } from "./storage";

export type UiFont = "vazir" | "hand" | "nastaliq" | "custom";
export type UiSize = "small" | "medium" | "large" | "xlarge";
export type DarkTheme = "forest" | "midnight" | "grape" | "wine";
export type ThemePref = DarkTheme | "light" | "auto";

export const SIZE_ZOOM: Record<UiSize, number> = {
  small: 0.92,
  medium: 1,
  large: 1.08,
  xlarge: 1.16,
};

export interface UiPrefs {
  font: UiFont;
  /** شناسهٔ فونت دلخواه فعال (وقتی font برابر "custom" است) */
  fontId: string | null;
  size: UiSize;
  theme: ThemePref;
  /** آخرین تم تیرهٔ انتخاب‌شده؛ دکمهٔ خورشید هدر بین این و روشن جابه‌جا می‌شود */
  darkTheme: DarkTheme;
}

const KEY = "salam-prefs-v1";
const FONTS: UiFont[] = ["vazir", "hand", "nastaliq", "custom"];
const SIZES: UiSize[] = ["small", "medium", "large", "xlarge"];
const DARK_THEMES: DarkTheme[] = ["forest", "midnight", "grape", "wine"];

export function loadPrefs(): UiPrefs {
  const dflt: UiPrefs = { font: "vazir", fontId: null, size: "medium", theme: "forest", darkTheme: "forest" };
  // مهاجرت از کلید قدیمی تم (salam-tr-theme: dark/light)
  const legacy = readLS("salam-tr-theme");
  if (legacy === "light") dflt.theme = "light";
  try {
    const raw = readLS(KEY);
    if (!raw) return dflt;
    const v = JSON.parse(raw) as Partial<UiPrefs>;
    return {
      font: FONTS.includes(v.font as UiFont) ? (v.font as UiFont) : dflt.font,
      fontId: typeof v.fontId === "string" ? v.fontId : null,
      size: SIZES.includes(v.size as UiSize) ? (v.size as UiSize) : dflt.size,
      theme:
        v.theme === "light" || v.theme === "auto" || DARK_THEMES.includes(v.theme as DarkTheme)
          ? (v.theme as ThemePref)
          : dflt.theme,
      darkTheme: DARK_THEMES.includes(v.darkTheme as DarkTheme)
        ? (v.darkTheme as DarkTheme)
        : "forest",
    };
  } catch {
    return dflt;
  }
}

export function savePrefs(p: UiPrefs): void {
  writeLS(KEY, JSON.stringify(p));
}
