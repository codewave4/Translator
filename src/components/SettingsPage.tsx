import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Check,
  Download,
  ExternalLink,
  RotateCcw,
  Settings,
  Sun,
  SunMoon,
  Trash2,
  Upload,
} from "lucide-react";
import { getVoicePref, langByCode, saveVoicePref, store, type ToastType } from "../lib/translator";
import { removeLS } from "../lib/storage";
import { useI18n, type UiLang } from "../lib/i18n";
import {
  SIZE_ZOOM,
  type DarkTheme,
  type UiFont,
  type UiPrefs,
  type UiSize,
} from "../lib/prefs";
import VoicePicker from "./VoicePicker";
import {
  addCustomFont,
  assertValidFont,
  deleteCustomFont,
  fontFamilyFor,
  listCustomFonts,
  type CustomFontMeta,
} from "../lib/customFont";
import { FLAG_CN, FLAG_GB, FLAG_IR, FLAG_RU } from "../lib/flags";
import { canPromptInstall, isIOS, isStandalone, promptInstall } from "../lib/install";
import { GITHUB_URL } from "./Sections";
import { GithubIcon } from "./icons";
import { cn } from "../utils/cn";

interface SettingsPageProps {
  prefs: UiPrefs;
  onPrefs: (p: UiPrefs) => void;
  onBack: () => void;
  notify: (msg: string, type?: ToastType) => void;
}

const UI_LANGS: { id: UiLang; flag: string; native: string; pos?: string }[] = [
  { id: "fa", flag: FLAG_IR, native: "فارسی" },
  { id: "en", flag: FLAG_GB, native: "English" },
  { id: "zh", flag: FLAG_CN, native: "中文", pos: "22% 32%" },
  { id: "ru", flag: FLAG_RU, native: "Русский" },
];

const FONT_ROWS: { id: UiFont; name: "font_default" | "font_hand" | "font_nastaliq"; sub: "font_default_sub" | "font_hand_sub" | "font_nastaliq_sub"; style?: CSSProperties }[] = [
  { id: "vazir", name: "font_default", sub: "font_default_sub" },
  { id: "hand", name: "font_hand", sub: "font_hand_sub", style: { fontFamily: "'Dastkhat', cursive" } },
  { id: "nastaliq", name: "font_nastaliq", sub: "font_nastaliq_sub", style: { fontFamily: "'Noto Nastaliq Urdu', serif" } },
];

const SIZES: { id: UiSize; label: "size_small" | "size_medium" | "size_large" | "size_xlarge" }[] = [
  { id: "small", label: "size_small" },
  { id: "medium", label: "size_medium" },
  { id: "large", label: "size_large" },
  { id: "xlarge", label: "size_xlarge" },
];

const DARK_THEMES: { id: DarkTheme; label: "theme_forest" | "theme_midnight" | "theme_grape" | "theme_wine"; surface: string; accent: string }[] = [
  { id: "forest", label: "theme_forest", surface: "#0b2422", accent: "#ddb254" },
  { id: "midnight", label: "theme_midnight", surface: "#081226", accent: "#7cc4ff" },
  { id: "grape", label: "theme_grape", surface: "#1a0f2e", accent: "#c4a7ff" },
  { id: "wine", label: "theme_wine", surface: "#240c17", accent: "#f2a7bb" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="mb-2.5 px-1 text-xs font-extrabold text-pine-950/50 dark:text-white/50">
        {title}
      </h2>
      <div className="space-y-2 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-pine-900/10 dark:bg-pine-900 dark:ring-white/10">
        {children}
      </div>
    </section>
  );
}

function CheckMark({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition",
        on
          ? "border-gold-400 bg-gold-400 text-pine-950"
          : "border-pine-950/20 dark:border-white/25"
      )}
    >
      {on && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
    </span>
  );
}

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition",
        on ? "bg-pine-800 dark:bg-gold-400" : "bg-pine-950/15 dark:bg-white/15"
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all",
          on ? "inset-inline-end-1 start-auto" : "start-1"
        )}
        style={on ? { insetInlineStart: "auto", insetInlineEnd: 4 } : { insetInlineStart: 4 }}
      />
    </button>
  );
}

const rowCls = (on: boolean) =>
  cn(
    "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start ring-1 transition",
    on
      ? "bg-pine-950/5 ring-pine-800/40 dark:bg-white/10 dark:ring-gold-400/50"
      : "bg-transparent ring-pine-950/10 hover:bg-pine-950/[0.03] dark:ring-white/12 dark:hover:bg-white/5"
  );

export default function SettingsPage({ prefs, onPrefs, onBack, notify }: SettingsPageProps) {
  const { t, lang, setLang, ln, dir, n } = useI18n();
  const [srcCode] = useState(() => {
    const v = store.get("salam-tr-src", "auto");
    return v === "auto" ? "fa" : v;
  });
  const [tgtCode] = useState(() => store.get("salam-tr-tgt", "en"));
  const [auto, setAuto] = useState(() => store.get("salam-tr-auto", "1") === "1");
  const [saveHist, setSaveHist] = useState(() => store.get("salam-tr-savehist", "1") === "1");
  const [confirmClear, setConfirmClear] = useState(false);

  /* --- فونت‌های دلخواه کاربر --- */
  const [cfList, setCfList] = useState<CustomFontMeta[]>(() => listCustomFonts());
  const [pendingFont, setPendingFont] = useState<{
    data: ArrayBuffer;
    fileName: string;
    size: number;
    name: string;
  } | null>(null);
  const [armedDel, setArmedDel] = useState<string | null>(null);
  const [standalone, setStandalone] = useState(() => isStandalone());
  const [, setPromptTick] = useState(0);
  useEffect(() => {
    const fn = () => setPromptTick((v) => v + 1);
    window.addEventListener("beforeinstallprompt", fn);
    return () => window.removeEventListener("beforeinstallprompt", fn);
  }, []);
  const handleInstall = async () => {
    if (canPromptInstall()) {
      if (await promptInstall()) setStandalone(true);
    } else if (!isIOS()) {
      notify(t("install_app_sub"), "info");
    }
  };
  const fontFileRef = useRef<HTMLInputElement>(null);
  const fmtSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${n((bytes / (1024 * 1024)).toFixed(1))} MB`
      : `${n(Math.max(1, Math.round(bytes / 1024)))} KB`;
  const onFontFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 12 * 1024 * 1024) {
      notify(t("font_err"), "error");
      return;
    }
    try {
      const data = await f.arrayBuffer();
      await assertValidFont(data); // فونت نباشد همین‌جا خطا می‌دهد و فرم اسم باز نمی‌شود
      setPendingFont({
        data,
        fileName: f.name,
        size: f.size,
        name: f.name.replace(/\.[^.]+$/, ""),
      });
    } catch {
      notify(t("font_err"), "error");
    }
  };
  const confirmFont = async () => {
    if (!pendingFont) return;
    try {
      const meta = await addCustomFont(
        pendingFont.data,
        pendingFont.name.trim() || pendingFont.fileName,
        pendingFont.fileName,
        pendingFont.size
      );
      setCfList(listCustomFonts());
      setPendingFont(null);
      onPrefs({ ...prefs, font: "custom", fontId: meta.id });
      notify(t("font_done"), "success");
    } catch {
      notify(t("font_err"), "error");
    }
  };
  const removeFont = async (id: string) => {
    await deleteCustomFont(id);
    setCfList(listCustomFonts());
    setArmedDel(null);
    if (prefs.font === "custom" && prefs.fontId === id) {
      onPrefs({ ...prefs, font: "vazir", fontId: null });
    }
  };

  /* --- ذخیره / انصراف / پیش‌فرض ---
     قانون رد (۲۰۲۶-12-04): فقط «ذخیره» تغییرات را نگه می‌دارد. هنگام بازشدن
     صفحه یک نسخهٔ پشتیبان گرفته می‌شود و «خروج» و «انصراف» هر دو همان را
     برمی‌گردانند (هیچ تغییری اعمال نمی‌شود). «پیش‌فرض» مقادیر کارخانه را
     زنده اعمال می‌کند و در صفحه می‌ماند — آن هم فقط با «ذخیره» ماندگار می‌شود. */
  const srcPrefix = langByCode(srcCode).speech.slice(0, 2).toLowerCase();
  const tgtPrefix = langByCode(tgtCode).speech.slice(0, 2).toLowerCase();
  const [voiceVer, setVoiceVer] = useState(0);
  const snapRef = useRef<{
    prefs: UiPrefs;
    lang: UiLang;
    auto: boolean;
    saveHist: boolean;
    voices: Record<string, { voiceURI?: string; rate?: number }>;
  } | null>(null);
  if (!snapRef.current) {
    const voices: Record<string, { voiceURI?: string; rate?: number }> = {};
    for (const px of [srcPrefix, tgtPrefix]) voices[px] = { ...getVoicePref(px) };
    snapRef.current = { prefs, lang, auto, saveHist, voices };
  }
  const doSave = () => onBack();
  const doCancel = () => {
    const snap = snapRef.current;
    if (snap) {
      onPrefs(snap.prefs);
      setLang(snap.lang);
      store.set("salam-tr-auto", snap.auto ? "1" : "0");
      store.set("salam-tr-savehist", snap.saveHist ? "1" : "0");
      for (const [px, v] of Object.entries(snap.voices)) {
        saveVoicePref(px, { voiceURI: v.voiceURI, rate: v.rate });
      }
    }
    onBack();
  };
  const doReset = () => {
    onPrefs({ font: "vazir", fontId: null, size: "medium", theme: "forest", darkTheme: "forest" });
    setLang("fa");
    setAuto(true);
    store.set("salam-tr-auto", "1");
    setSaveHist(true);
    store.set("salam-tr-savehist", "1");
    for (const px of [srcPrefix, tgtPrefix]) {
      saveVoicePref(px, { voiceURI: undefined, rate: undefined });
    }
    setVoiceVer((v) => v + 1);
  };

  const toggleAuto = () => {
    const v = !auto;
    setAuto(v);
    store.set("salam-tr-auto", v ? "1" : "0");
  };
  const toggleSaveHist = () => {
    const v = !saveHist;
    setSaveHist(v);
    store.set("salam-tr-savehist", v ? "1" : "0");
  };
  const clearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 2600);
      return;
    }
    removeLS("salam-tr-history-v1");
    setConfirmClear(false);
    notify(t("n_history_cleared"), "success");
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-cream dark:bg-pine-950">
      <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-4 sm:px-6">
        {/* نوار بالا */}
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-2.5 text-lg font-black text-pine-950 dark:text-white">
            <Settings className="h-5 w-5 text-clay-500 dark:text-gold-400" />
            {t("settings_title")}
          </h1>
          <button
            type="button"
            onClick={doCancel}
            aria-label={t("settings_exit")}
            className="inline-flex h-10 items-center gap-[7px] rounded-xl bg-pine-950/6 px-[15px] text-[13px] font-extrabold text-pine-950 ring-1 ring-pine-900/10 transition hover:bg-pine-950/10 dark:bg-white/8 dark:text-white dark:ring-white/15 dark:hover:bg-white/15"
          >
            <span>{t("settings_exit")}</span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-clay-500 dark:stroke-gold-400"
              style={dir === "ltr" ? { transform: "scaleX(-1)" } : undefined}
              aria-hidden="true"
            >
              <path d="M4 12h13" />
              <path d="M12 5.5 18.5 12 12 18.5" />
            </svg>
          </button>
        </div>

        {/* زبان برنامه */}
        <Section title={t("set_language")}>
          {UI_LANGS.map((l) => {
            const on = lang === l.id;
            return (
              <button key={l.id} type="button" onClick={() => setLang(l.id)} className={rowCls(on)}>
                <img
                  src={l.flag}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-full object-cover shadow ring-2 ring-white/20"
                  style={l.pos ? { objectPosition: l.pos } : undefined}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-extrabold text-pine-950 dark:text-white">
                    {l.native}
                  </span>
                  <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                    {on ? t("set_language_current") : ln(l.id)}
                  </span>
                </span>
                <CheckMark on={on} />
              </button>
            );
          })}
        </Section>

        {/* قلم */}
        <Section title={t("set_font")}>
          {FONT_ROWS.map((f) => {
            const on = prefs.font === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onPrefs({ ...prefs, font: f.id })}
                className={rowCls(on)}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-extrabold text-pine-950 dark:text-white">
                    {t(f.name)}
                  </span>
                  <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                    {t(f.sub)}
                  </span>
                </span>
                <span
                  className="shrink-0 text-base text-clay-600 dark:text-gold-400"
                  style={f.style}
                >
                  {t("font_sample")}
                </span>
                <CheckMark on={on} />
              </button>
            );
          })}

          {/* فونت‌های دلخواه کاربر */}
          {cfList.map((f) => {
            const on = prefs.font === "custom" && prefs.fontId === f.id;
            const armed = armedDel === f.id;
            return (
              <div
                key={f.id}
                onClick={() => onPrefs({ ...prefs, font: "custom", fontId: f.id })}
                className={cn(rowCls(on), "cursor-pointer")}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-extrabold text-pine-950 dark:text-white">
                    {f.name}
                  </span>
                  <span className="block truncate text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                    {f.fileName} • {fmtSize(f.size)}
                  </span>
                </span>
                <span
                  className="shrink-0 text-base text-clay-600 dark:text-gold-400"
                  style={{ fontFamily: `'${fontFamilyFor(f.id)}', cursive` }}
                >
                  {t("font_sample")}
                </span>
                <button
                  type="button"
                  aria-label={t("font_remove")}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (armed) void removeFont(f.id);
                    else {
                      setArmedDel(f.id);
                      setTimeout(() => setArmedDel((cur) => (cur === f.id ? null : cur)), 3000);
                    }
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-extrabold transition",
                    armed
                      ? "bg-red-500 text-white"
                      : "bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400"
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {armed && t("font_del_confirm")}
                </button>
                <CheckMark on={on} />
              </div>
            );
          })}

          {/* افزودن فونت تازه */}
          {!pendingFont ? (
            <button
              type="button"
              onClick={() => fontFileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[13.5px] font-extrabold text-clay-600 ring-1 ring-dashed ring-pine-800/40 transition hover:bg-pine-950/[0.03] dark:text-gold-400 dark:ring-gold-400/40 dark:hover:bg-white/5"
            >
              <Upload className="h-4 w-4" />
              {t("font_add_btn")}
            </button>
          ) : (
            <div className="rounded-2xl px-3 py-3 ring-1 ring-pine-800/40 dark:ring-gold-400/50">
              <label className="mb-1.5 block text-[12px] font-extrabold text-pine-950/60 dark:text-white/60">
                {t("font_name_label")}
              </label>
              <input
                value={pendingFont.name}
                onChange={(e) => setPendingFont({ ...pendingFont, name: e.target.value })}
                placeholder={t("font_name_ph")}
                className="w-full rounded-xl bg-pine-950/5 px-3 py-2.5 text-[14px] font-bold text-pine-950 outline-none ring-1 ring-pine-950/10 focus:ring-pine-800/40 dark:bg-white/8 dark:text-white dark:ring-white/12 dark:focus:ring-gold-400/50"
              />
              <p className="mt-1.5 text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                {pendingFont.fileName} • {fmtSize(pendingFont.size)}
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => void confirmFont()}
                  className="flex-1 rounded-xl bg-gold-400 px-3 py-2 text-[13px] font-black text-pine-950 transition hover:bg-gold-300"
                >
                  {t("font_add_confirm")}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingFont(null)}
                  className="rounded-xl bg-pine-950/6 px-4 py-2 text-[13px] font-extrabold text-pine-950 transition hover:bg-pine-950/10 dark:bg-white/8 dark:text-white dark:hover:bg-white/15"
                >
                  {t("settings_cancel")}
                </button>
              </div>
            </div>
          )}
          <input
            ref={fontFileRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            className="hidden"
            onChange={(e) => void onFontFile(e)}
          />
        </Section>

        {/* اندازهٔ فونت */}
        <Section title={t("set_font_size")}>
          <div className="grid grid-cols-4 gap-1 rounded-2xl bg-pine-950/5 p-1 dark:bg-white/8">
            {SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onPrefs({ ...prefs, size: s.id })}
                className={cn(
                  "rounded-xl py-2 text-[13px] font-extrabold transition",
                  prefs.size === s.id
                    ? "bg-pine-950 text-white dark:bg-gold-400 dark:text-pine-950"
                    : "text-pine-950/55 hover:text-pine-950 dark:text-white/55 dark:hover:text-white"
                )}
              >
                {t(s.label)}
              </button>
            ))}
          </div>
          <p
            className="rounded-2xl px-3 py-3 leading-8 text-pine-950 ring-1 ring-pine-950/10 dark:text-white dark:ring-white/12"
            style={{ fontSize: `${15 * SIZE_ZOOM[prefs.size]}px` }}
          >
            {t("size_sample")}
          </p>
        </Section>

        {/* صدا */}
        <Section title={t("set_voice")}>
          <div className="px-1 pt-1">
            <p className="mb-2 text-[13px] font-black text-pine-950 dark:text-white">
              {t("voice_for", { lang: ln(srcCode) })}
            </p>
            <VoicePicker
              key={`src-${voiceVer}`}
              speechLang={langByCode(srcCode).speech}
              sampleText={langByCode(srcCode).native}
            />
          </div>
          {tgtCode !== srcCode && (
            <div className="px-1 pt-3">
              <p className="mb-2 text-[13px] font-black text-pine-950 dark:text-white">
                {t("voice_for", { lang: ln(tgtCode) })}
              </p>
              <VoicePicker
                key={`tgt-${voiceVer}`}
                speechLang={langByCode(tgtCode).speech}
                sampleText={langByCode(tgtCode).native}
              />
            </div>
          )}
        </Section>

        {/* تم */}
        <Section title={t("set_theme")}>
          <div className="grid grid-cols-2 gap-2">
            {DARK_THEMES.map((th) => {
              const on = prefs.theme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onPrefs({ ...prefs, theme: th.id, darkTheme: th.id })}
                  className={rowCls(on)}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full ring-2 ring-white/20"
                    style={{ background: th.surface }}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: th.accent }} />
                  </span>
                  <span className="flex-1 text-[14px] font-extrabold text-pine-950 dark:text-white">
                    {t(th.label)}
                  </span>
                  <CheckMark on={on} />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onPrefs({ ...prefs, theme: "light" })}
              className={rowCls(prefs.theme === "light")}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand text-pine-800 ring-2 ring-pine-900/10">
                <Sun className="h-4.5 w-4.5" />
              </span>
              <span className="flex-1 text-[14px] font-extrabold text-pine-950 dark:text-white">
                {t("theme_light")}
              </span>
              <CheckMark on={prefs.theme === "light"} />
            </button>
            <button
              type="button"
              onClick={() => onPrefs({ ...prefs, theme: "auto" })}
              className={rowCls(prefs.theme === "auto")}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine-950/8 text-pine-800 ring-2 ring-pine-900/10 dark:bg-white/10 dark:text-white">
                <SunMoon className="h-4.5 w-4.5" />
              </span>
              <span className="flex-1 text-[14px] font-extrabold text-pine-950 dark:text-white">
                {t("theme_auto")}
              </span>
              <CheckMark on={prefs.theme === "auto"} />
            </button>
          </div>
        </Section>

        {/* رفتار و حریم خصوصی */}
        <Section title={t("set_general")}>
          <div className={rowCls(false)}>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-extrabold text-pine-950 dark:text-white">
                {t("auto_translate")}
              </span>
            </span>
            <Switch on={auto} onClick={toggleAuto} label={t("auto_translate")} />
          </div>
          <div className={rowCls(false)}>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-extrabold text-pine-950 dark:text-white">
                {t("save_history")}
              </span>
              <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                {t("save_history_sub")}
              </span>
            </span>
            <Switch on={saveHist} onClick={toggleSaveHist} label={t("save_history")} />
          </div>
          <button
            type="button"
            onClick={clearHistory}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start ring-1 transition",
              confirmClear
                ? "bg-red-500 text-white ring-red-500"
                : "bg-transparent text-red-600 ring-red-500/30 hover:bg-red-500/5 dark:text-red-400 dark:ring-red-400/30"
            )}
          >
            <Trash2 className="h-4.5 w-4.5 shrink-0" />
            <span className="flex-1 text-[14px] font-extrabold">
              {confirmClear ? t("clear_confirm") : t("clear_history")}
            </span>
          </button>
        </Section>

        {/* دربارهٔ برنامه */}
        <Section title={t("set_about")}>
          <div className={rowCls(false)}>
            <span className="flex-1 text-[14px] font-extrabold text-pine-950 dark:text-white">
              {t("about_version")}
            </span>
            <span className="text-[13px] font-bold text-pine-950/50 dark:text-white/50">
              {n("1.0.0")}
            </span>
          </div>
          {!standalone && (
            <button type="button" onClick={() => void handleInstall()} className={rowCls(false)}>
              <Download className="h-5 w-5 shrink-0 text-clay-600 dark:text-gold-400" />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-extrabold text-pine-950 dark:text-white">
                  {t("install_app")}
                </span>
                <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                  {isIOS() ? t("install_ios") : t("install_app_sub")}
                </span>
              </span>
            </button>
          )}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={rowCls(false)}
          >
            <GithubIcon className="h-5 w-5 shrink-0 text-pine-950 dark:text-white" />
            <span className="flex-1 text-[14px] font-extrabold text-pine-950 dark:text-white">
              {t("github_btn")}
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-pine-950/40 dark:text-white/40" />
          </a>
          <p className="px-2 pb-1 pt-1 text-center text-[11.5px] leading-6 text-pine-950/50 dark:text-white/50">
            {t("footer_powered")}
          </p>
        </Section>
      </div>
      </div>

      {/* نوار پایانی: ذخیره / انصراف / پیش‌فرض */}
      <div className="shrink-0 border-t border-pine-900/10 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-pine-950/85">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={doSave}
            className="flex-1 rounded-2xl bg-pine-950 py-3 text-sm font-black text-white shadow-md transition active:scale-[0.99] dark:bg-gold-400 dark:text-pine-950"
          >
            {t("save")}
          </button>
          <button
            type="button"
            onClick={doCancel}
            className="flex-1 rounded-2xl bg-pine-950/5 py-3 text-sm font-black text-pine-950 ring-1 ring-pine-900/10 transition active:scale-[0.99] dark:bg-white/8 dark:text-white dark:ring-white/15"
          >
            {t("settings_cancel")}
          </button>
          <button
            type="button"
            onClick={doReset}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-pine-950/5 py-3 text-sm font-black text-pine-950 ring-1 ring-pine-900/10 transition active:scale-[0.99] dark:bg-white/8 dark:text-white dark:ring-white/15"
          >
            <RotateCcw className="h-4 w-4" />
            {t("settings_reset")}
          </button>
        </div>
      </div>
    </div>
  );
}
