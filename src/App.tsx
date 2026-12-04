import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  History as HistoryIcon,
  Info,
  Languages,
  MessageCircle,
  Settings as SettingsIcon,
} from "lucide-react";
import Header, { type Tab } from "./components/Header";
import SettingsPage from "./components/SettingsPage";
import { loadPrefs, savePrefs, SIZE_ZOOM, type UiPrefs } from "./lib/prefs";
import { fontFamilyFor, registerAllCustomFonts } from "./lib/customFont";
import Translator from "./components/Translator";
import Chat from "./components/Chat";
import { Features, Footer } from "./components/Sections";
import {
  LANGUAGES,
  loadHistory,
  saveHistory,
  type HistoryItem,
  type ToastType,
} from "./lib/translator";
import { isNativeApp } from "./lib/offline";
import HistoryPanel from "./components/HistoryPanel";
import {
  I18nContext,
  UI_LANG_KEY,
  createI18n,
  readStoredLang,
  translate,
  type UiLang,
} from "./lib/i18n";
import { onStorageFailure, readLS, writeLS } from "./lib/storage";
import { cn } from "./utils/cn";

interface Toast {
  id: number;
  msg: string;
  type: ToastType;
}

const toastStyle: Record<ToastType, { cls: string; Icon: typeof Info }> = {
  success: {
    cls: "bg-emerald-500 text-white shadow-emerald-500/30",
    Icon: CheckCircle2,
  },
  error: {
    cls: "bg-red-500 text-white shadow-red-500/30",
    Icon: AlertCircle,
  },
  info: {
    cls: "bg-pine-950 text-white ring-1 ring-white/15 dark:bg-gold-400 dark:text-pine-950 dark:ring-0",
    Icon: Info,
  },
};

const TAB_KEY = "salam-tr-tab";

export default function App() {
  const [prefs, setPrefsState] = useState<UiPrefs>(loadPrefs);
  const setPrefs = (p: UiPrefs) => {
    setPrefsState(p);
    savePrefs(p);
  };
  const [systemDark, setSystemDark] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-color-scheme: dark)").matches
  );
  const [view, setView] = useState<"main" | "settings">("main");
  const isDark =
    prefs.theme !== "light" && (prefs.theme !== "auto" || systemDark);
  const darkVariant =
    prefs.theme === "midnight" ||
    prefs.theme === "grape" ||
    prefs.theme === "wine" ||
    prefs.theme === "forest"
      ? prefs.theme
      : prefs.darkTheme;
  const [lang, setLang] = useState<UiLang>(readStoredLang);
  const [tab, setTab] = useState<Tab>(() =>
    readLS(TAB_KEY) === "chat" ? "chat" : "translate"
  );
  /* --- حالت اپ اندروید: به‌جای هدر و سوییچر وب، چهار تب پایین صفحه --- */
  const native = isNativeApp();
  const [appTab, setAppTab] = useState<"translate" | "chat" | "history" | "settings">("translate");
  const [appHistory, setAppHistory] = useState<HistoryItem[]>(loadHistory);
  const [restoreReq, setRestoreReq] = useState<{ item: HistoryItem; seq: number } | null>(null);
  /** وقتی از چت روی «تنظیم کلید» می‌زنیم، پنل کلید در مترجم باز شود */
  const [openApiSignal, setOpenApiSignal] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const i18n = useMemo(() => createI18n(lang, setLang), [lang]);
  const { t, n } = i18n;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);

  // فونت دلخواه کاربر (اگر ذخیره شده) از حافظهٔ مرورگر ثبت می‌شود
  useEffect(() => {
    void registerAllCustomFonts();
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("dark", isDark);
    if (isDark) el.dataset.theme = darkVariant;
    else delete el.dataset.theme;
    el.dataset.font = prefs.font;
    if (prefs.font === "custom" && prefs.fontId) {
      el.style.setProperty("--font-custom", `"${fontFamilyFor(prefs.fontId)}"`);
    } else {
      el.style.removeProperty("--font-custom");
    }
    writeLS("salam-tr-theme", isDark ? "dark" : "light");
  }, [isDark, darkVariant, prefs.font, prefs.fontId]);

  // اندازهٔ فونت: زوم روی کل بدنه — المنت‌های fixed هم درست سر جایشان می‌مانند
  useEffect(() => {
    document.body.style.zoom = String(SIZE_ZOOM[prefs.size]);
  }, [prefs.size]);

  // اعمال زبان و جهت صفحه (راست‌چین برای فارسی، چپ‌چین برای انگلیسی)
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.title = translate(lang, "doc_title");
    writeLS(UI_LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    writeLS(TAB_KEY, tab);
  }, [tab]);

  const notify = useCallback((msg: string, type: ToastType = "success") => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p.slice(-2), { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 2800);
  }, []);

  // اگر ذخیره‌سازی روی این دستگاه خراب باشد (سهمیه پر/حالت خصوصی)، کاربر یک‌بار در هر نشست مطلع می‌شود
  useEffect(
    () => onStorageFailure(() => notify(translate(lang, "storage_error"), "error")),
    [lang, notify]
  );

  /* تاریخچه در تب اپ از همان حافظهٔ مشترک خوانده/نوشته می‌شود */
  useEffect(() => {
    if (appTab === "history") setAppHistory(loadHistory());
  }, [appTab]);

  const appToggleFav = (id: string) =>
    setAppHistory((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, fav: !h.fav } : h));
      saveHistory(next);
      return next;
    });
  const appDeleteItem = (id: string) =>
    setAppHistory((prev) => {
      const next = prev.filter((h) => h.id !== id);
      saveHistory(next);
      return next;
    });
  const appClearHistory = () => {
    setAppHistory([]);
    saveHistory([]);
    notify(t("n_history_cleared"), "success");
  };
  const appRestore = (item: HistoryItem) => {
    setRestoreReq({ item, seq: Date.now() });
    setAppTab("translate");
  };
  const goSetupKeyApp = () => {
    setAppTab("translate");
    setOpenApiSignal((v) => v + 1);
    setTimeout(() => document.getElementById("translator")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const goSetupKey = () => {
    setTab("translate");
    setOpenApiSignal((v) => v + 1);
    setTimeout(() => document.getElementById("translator")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  /* ================= حالت اپ اندروید =================
     هدر، هیرو، بخش‌های معرفی و فوتر وب نیستند؛ چهار تب پایین صفحه:
     ترجمه / چت (تمام‌صفحه) / تاریخچه / تنظیمات. نسخهٔ وب دست‌نخورده است. */
  if (native) {
    const appTabs = [
      { id: "translate" as const, label: t("nav_translator"), Icon: Languages },
      { id: "chat" as const, label: t("nav_chat"), Icon: MessageCircle },
      { id: "history" as const, label: t("nav_history"), Icon: HistoryIcon },
      { id: "settings" as const, label: t("settings_title"), Icon: SettingsIcon },
    ];
    return (
      <I18nContext.Provider value={i18n}>
        <div className="flex h-dvh flex-col bg-cream dark:bg-pine-950">
          <div className="relative min-h-0 flex-1">
            <div className={appTab === "translate" ? "h-full overflow-y-auto" : "hidden"}>
              <Translator
                appMode
                notify={notify}
                openApiSignal={openApiSignal}
                active={appTab === "translate"}
                restoreRequest={restoreReq}
              />
            </div>
            <div className={appTab === "chat" ? "h-full" : "hidden"}>
              <Chat appMode notify={notify} onSetupKey={goSetupKeyApp} active={appTab === "chat"} />
            </div>
            <div className={appTab === "history" ? "h-full overflow-y-auto" : "hidden"}>
              <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
                <HistoryPanel
                  alwaysOpen
                  items={appHistory}
                  onRestore={appRestore}
                  onToggleFav={appToggleFav}
                  onDelete={appDeleteItem}
                  onClear={appClearHistory}
                  notify={notify}
                />
              </div>
            </div>
            <div className={appTab === "settings" ? "h-full" : "hidden"}>
              <SettingsPage asTab prefs={prefs} onPrefs={setPrefs} onBack={() => {}} notify={notify} />
            </div>
          </div>

          {/* نوار تب‌های پایین */}
          <nav
            aria-label="tabs"
            className="relative z-40 shrink-0 border-t border-pine-900/10 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/10 dark:bg-pine-950/90"
          >
            <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 py-2">
              {appTabs.map(({ id, label, Icon }) => {
                const on = appTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAppTab(id)}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-bold transition",
                      on
                        ? "text-clay-600 dark:text-gold-400"
                        : "text-ink/40 hover:text-pine-950 dark:text-white/40 dark:hover:text-white"
                    )}
                  >
                    <Icon className="h-6 w-6" strokeWidth={on ? 2.4 : 2} />
                    {label}
                    <span className={cn("h-1 w-1 rounded-full", on ? "bg-clay-500 dark:bg-gold-400" : "bg-transparent")} />
                  </button>
                );
              })}
            </div>
          </nav>

          {/* toasts — بالای نوار تب‌ها */}
          <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-24 right-1/2 z-[80] flex w-full max-w-sm translate-x-1/2 flex-col items-center gap-2 px-4">
            <AnimatePresence>
              {toasts.map((tst) => {
                const s = toastStyle[tst.type];
                return (
                  <motion.div
                    key={tst.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={cn(
                      "pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-black shadow-2xl",
                      s.cls
                    )}
                  >
                    <s.Icon className="h-5 w-5 shrink-0" />
                    {tst.msg}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </I18nContext.Provider>
    );
  }

  return (
    <I18nContext.Provider value={i18n}>
      <div id="top" className="min-h-screen">
        <Header
          theme={isDark ? "dark" : "light"}
          onToggleTheme={() =>
            setPrefs({ ...prefs, theme: isDark ? "light" : prefs.darkTheme })
          }
          onOpenSettings={() => setView("settings")}
          tab={tab}
          onTab={setTab}
        />

        {/* hero (فقط در تب مترجم) */}
        {tab === "translate" && (
          <div className="relative overflow-hidden">
            <div className="pattern-girih-dark absolute inset-0 opacity-70 dark:hidden" />
            <div className="pattern-girih absolute inset-0 hidden dark:block" />
            <div className="absolute -top-32 right-1/4 h-72 w-72 rounded-full bg-clay-500/15 blur-[110px] dark:bg-clay-600/20" />
            <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-gold-500/15 blur-[110px]" />

            <div className="relative mx-auto max-w-6xl px-4 pb-2 pt-6 text-center sm:px-6 sm:pt-16">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[13px] font-black text-pine-800 shadow-sm ring-1 ring-pine-900/10 dark:bg-white/8 dark:text-gold-400 dark:ring-white/10"
              >
                <BadgeCheck className="h-4 w-4 text-emerald-500" />
                {t("hero_badge", { n: n(LANGUAGES.length) })}
              </motion.div>
              <motion.h1
                key={`h1-${lang}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="mt-3 text-3xl font-black leading-[1.5] text-pine-950 sm:mt-5 sm:text-5xl sm:leading-[1.6] dark:text-white"
              >
                {t("hero_title_before")}
                <span className="text-clay-500"> {t("hero_title_accent")} </span>
                {t("hero_title_after")}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16 }}
                className="mx-auto mt-3 hidden max-w-2xl text-[15px] leading-8 text-ink/60 sm:block sm:text-base dark:text-white/60"
              >
                {t("hero_desc", { n: n(LANGUAGES.length - 2) })}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24 }}
                className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-6"
              >
                <a
                  href="#translator"
                  className="rounded-2xl bg-pine-950 px-5 py-2.5 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-clay-600 sm:px-6 sm:py-3 dark:bg-gold-400 dark:text-pine-950 dark:hover:bg-gold-500"
                >
                  {t("hero_cta_start")}
                </a>
                <button
                  type="button"
                  onClick={() => setTab("chat")}
                  className="rounded-2xl bg-white px-5 py-2.5 text-sm font-black text-pine-950 shadow-md ring-1 ring-pine-900/10 transition hover:-translate-y-0.5 hover:ring-clay-500/40 sm:px-6 sm:py-3 dark:bg-white/8 dark:text-white dark:ring-white/15 dark:hover:bg-white/12"
                >
                  {t("chat_title")}
                </button>
              </motion.div>
            </div>
          </div>
        )}

        <main className="pb-4">
          {/* هر دو تب همیشه سوار می‌مانند تا با جابه‌جایی بین تب‌ها، متن و وضعیت مترجم پاک نشود */}
          <div className={tab === "translate" ? undefined : "hidden"}>
            <Translator notify={notify} openApiSignal={openApiSignal} active={tab === "translate" && view === "main"} />
            <Features />
          </div>
          <div className={tab === "chat" ? undefined : "hidden"}>
            <Chat notify={notify} onSetupKey={goSetupKey} active={tab === "chat" && view === "main"} />
          </div>
        </main>
        <Footer />

        {view === "settings" && (
          <SettingsPage
            prefs={prefs}
            onPrefs={setPrefs}
            onBack={() => setView("main")}
            notify={notify}
          />
        )}

        {/* toasts */}
        <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-6 right-1/2 z-[80] flex w-full max-w-sm translate-x-1/2 flex-col items-center gap-2 px-4">
          <AnimatePresence>
            {toasts.map((tst) => {
              const s = toastStyle[tst.type];
              return (
                <motion.div
                  key={tst.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={cn(
                    "pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-black shadow-2xl",
                    s.cls
                  )}
                >
                  <s.Icon className="h-5 w-5 shrink-0" />
                  {tst.msg}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </I18nContext.Provider>
  );
}
