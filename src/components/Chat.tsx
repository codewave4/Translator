import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Loader2,
  List,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Settings2,
  Sparkles,
  Square,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  ProviderError,
  activeModel,
  brokenModelIds,
  fetchModels,
  hasActiveKey,
  loadApiSettings,
  providerById,
  orderModelsWithBroken,
  providerChat,
  recommendedModel,
  saveApiSettings,
  shortModel,
  type ApiSettings,
  type ChatMessage,
  type ModelInfo,
  type ProviderId,
} from "../lib/providers";
import { timeAgo, type Notify } from "../lib/translator";
import { readLS, writeLS } from "../lib/storage";
import { useI18n } from "../lib/i18n";
import { providerErrorMessage } from "./ApiKeyPanel";
import { cn } from "../utils/cn";

const CHAT_KEY = "salam-tr-chat-v1";
/** سقف یکسان پیام‌های نگه‌داشته‌شده: حافظه، بارگذاری و ذخیره هر سه همین را رعایت می‌کنند */
const CHAT_SAVE_LIMIT = 200;

interface Msg extends ChatMessage {
  id: string;
  stopped?: boolean;
}

/** پاک‌سازی پیام‌های ذخیره‌شده: پیام‌های خالی (مثلاً دستیارِ نیمه‌کارهٔ یک استریم ناتمام) نگه داشته نمی‌شوند */
function sanitizeMsgs(v: unknown): Msg[] {
  return Array.isArray(v)
    ? v
        .filter((m) => m && typeof m.content === "string" && m.content.trim() !== "")
        .slice(-CHAT_SAVE_LIMIT)
    : [];
}

/** عنوان خودکار گفت‌وگو از اولین پیام کاربر ساخته می‌شود */
function autoTitle(msgs: Msg[]): string {
  const first = msgs.find((m) => m.role === "user");
  return first ? first.content.trim().replace(/\s+/g, " ").slice(0, 42) : "";
}

const CONVS_KEY = "salam-tr-convs-v1";
/** سقف تعداد گفت‌وگوها؛ هنگام ساخت گفت‌وگوی تازه، قدیمی‌ترین‌های غیرفعال حذف می‌شوند */
const MAX_CONVS = 30;

interface Conv {
  id: string;
  title: string;
  /** نام دستی کاربر؛ اگر false باشد عنوان از اولین پیام ساخته می‌شود */
  custom: boolean;
  updatedAt: number;
  msgs: Msg[];
}

interface ConvStore {
  activeId: string;
  convs: Conv[];
}

function loadStore(): ConvStore {
  try {
    const raw = readLS(CONVS_KEY);
    if (raw) {
      const v = JSON.parse(raw) as { activeId?: unknown; convs?: unknown };
      if (v && Array.isArray(v.convs)) {
        const convs: Conv[] = v.convs
          .filter(
            (c): c is Record<string, unknown> =>
              !!c && typeof c === "object" && typeof (c as { id?: unknown }).id === "string"
          )
          .map((c) => ({
            id: c.id as string,
            title: typeof c.title === "string" ? c.title : "",
            custom: c.custom === true,
            updatedAt: typeof c.updatedAt === "number" ? c.updatedAt : Date.now(),
            msgs: sanitizeMsgs(c.msgs),
          }));
        if (convs.length) {
          const activeId = convs.some((c) => c.id === v.activeId) ? (v.activeId as string) : convs[0].id;
          return { activeId, convs };
        }
      }
    }
  } catch {
    /* قالب خراب: پایین‌تر از قالب قدیمی مهاجرت می‌شود */
  }
  // مهاجرت از قالب قدیمیِ تک‌گفت‌وگو (salam-tr-chat-v1)
  let legacy: Msg[] = [];
  try {
    legacy = sanitizeMsgs(JSON.parse(readLS(CHAT_KEY) ?? "[]"));
  } catch {
    legacy = [];
  }
  const conv: Conv = {
    id: uid(),
    title: autoTitle(legacy),
    custom: false,
    updatedAt: Date.now(),
    msgs: legacy,
  };
  return { activeId: conv.id, convs: [conv] };
}

function saveStore(st: ConvStore) {
  writeLS(CONVS_KEY, JSON.stringify(st));
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random());

const RTL_RE = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const isRtl = (s: string) => {
  const m = s.match(/[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]|[A-Za-z]/);
  return m ? RTL_RE.test(m[0]) : false;
};

interface Props {
  notify: Notify;
  /** باز کردن مترجم + پنل کلید */
  onSetupKey: () => void;
  /** تب چت فعال است؛ چون تب‌ها همیشه سوارند، تنظیمات کلید هنگام فعال‌شدن دوباره خوانده می‌شود */
  active: boolean;
}

export default function Chat({ notify, onSetupKey, active }: Props) {
  const { t, n, lang, isFa } = useI18n();
  const [api, setApi] = useState<ApiSettings>(loadApiSettings);
  const [store, setStore] = useState<ConvStore>(loadStore);
  const [msgs, setMsgs] = useState<Msg[]>(
    () => store.convs.find((c) => c.id === store.activeId)?.msgs ?? []
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [armClear, setArmClear] = useState(false);
  /** برگهٔ فهرست گفت‌وگوها (پیشنهاد ۵) */
  const [sheetOpen, setSheetOpen] = useState(false);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [armDelConv, setArmDelConv] = useState<string | null>(null);
  /** منوی تعویض سریع مدل در هدر چت (پیشنهاد ۷۳) */
  const [menuOpen, setMenuOpen] = useState(false);
  const [modelMenu, setModelMenu] = useState<{ pid: ProviderId; list: ModelInfo[]; live: boolean } | null>(null);
  /** مدل‌هایی که قبلاً خطای مدل داده‌اند (برای بنر هشدار و ترتیب فهرست) */
  const [brokenSet, setBrokenSet] = useState<ReadonlySet<string>>(
    () => brokenModelIds(loadApiSettings().provider)
  );
  const [modelsLoading, setModelsLoading] = useState(false);
  const menuAbortRef = useRef<AbortController | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  /** کاربر تهِ لیست است؟ اسکرول خودکار فقط وقتی فعال است که خودش بالا نرفته باشد */
  const stickRef = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;
  const storeRef = useRef(store);
  storeRef.current = store;
  /** شمارهٔ اجرای جاری چت؛ با تعویض گفت‌وگو زیاد می‌شود تا تکه‌های اجرای قبلی روی گفت‌وگوی تازه ننشینند */
  const runSeqRef = useRef(0);
  const saveTimerRef = useRef<number | null>(null);

  // تنظیمات کلید ممکن است در تب مترجم عوض شده باشد؛ با فعال‌شدن تب چت دوباره خوانده می‌شود
  useEffect(() => {
    if (active) {
      setApi(loadApiSettings());
      setBrokenSet(brokenModelIds(loadApiSettings().provider));
    }
  }, [active]);

  useEffect(() => {
    setApi(loadApiSettings());
    const onFocus = () => setApi(loadApiSettings());
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      abortRef.current?.abort();
    };
  }, []);

  /** ذخیرهٔ پیام‌های گفت‌وگوی فعال در انبار گفت‌وگوها؛ عنوان خودکار و زمان گفت‌وگو هم تازه می‌شود */
  const persist = (nextMsgs: Msg[]) => {
    const s = storeRef.current;
    const convs = s.convs.map((c) =>
      c.id === s.activeId
        ? {
            ...c,
            msgs: nextMsgs.filter((m) => m.content.trim() !== "").slice(-CHAT_SAVE_LIMIT),
            updatedAt: Date.now(),
            title: c.custom ? c.title : autoTitle(nextMsgs) || c.title,
          }
        : c
    );
    const next: ConvStore = { ...s, convs };
    storeRef.current = next;
    setStore(next);
    saveStore(next);
  };

  // ذخیرهٔ چت حداکثر هر ۸۰۰ میلی‌ثانیه؛ موقع استریم روی هر تکهٔ متن ذخیره نمی‌شود
  useEffect(() => {
    if (saveTimerRef.current !== null) return;
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      persist(msgsRef.current);
    }, 800);
  }, [msgs]);

  // موقع بسته‌شدن یا پس‌زمینه‌رفتن صفحه، ذخیرهٔ معوق همان لحظه انجام می‌شود تا تهِ جواب از دست نرود
  useEffect(() => {
    const flush = () => {
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      persist(msgsRef.current);
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
      flush();
    };
  }, []);

  // اسکرول خودکار به آخرین پیام — فقط وقتی کاربر نزدیک تهِ لیست است
  useEffect(() => {
    const el = listRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  useEffect(() => {
    if (!armClear) return;
    const tm = setTimeout(() => setArmClear(false), 3000);
    return () => clearTimeout(tm);
  }, [armClear]);

  useEffect(() => {
    if (!armDelConv) return;
    const tm = setTimeout(() => setArmDelConv(null), 3000);
    return () => clearTimeout(tm);
  }, [armDelConv]);

  // بستن برگهٔ گفت‌وگوها با Escape
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  // auto-grow textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

  const ready = hasActiveKey(api);
  const provider = providerById(api.provider);
  const model = shortModel(activeModel(api));

  /** بازکردن منوی مدل: فهرست زندهٔ همان سرویس؛ نشد، فهرست داخلی (مثل پنل کلید) */
  const openModelMenu = async () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    setMenuOpen(true);
    if (modelMenu?.pid === api.provider) return;
    menuAbortRef.current?.abort();
    const ctrl = new AbortController();
    menuAbortRef.current = ctrl;
    setModelsLoading(true);
    try {
      const list = await fetchModels(api, ctrl.signal);
      if (ctrl.signal.aborted) return;
      setModelMenu({ pid: api.provider, list, live: true });
    } catch {
      if (ctrl.signal.aborted) return;
      const p = providerById(api.provider);
      setModelMenu({
        pid: api.provider,
        list: p.models.map((id) => ({ id, free: p.free || /:free$/.test(id) })),
        live: false,
      });
    } finally {
      if (!ctrl.signal.aborted) setModelsLoading(false);
    }
  };

  /** انتخاب مدل: در تنظیمات مشترک ذخیره می‌شود تا پنل کلید هم همان را ببیند */
  const pickModel = (id: string) => {
    const fresh = loadApiSettings();
    const base = fresh.provider === api.provider ? fresh : api;
    const next: ApiSettings = { ...base, models: { ...base.models, [base.provider]: id } };
    saveApiSettings(next);
    setApi(next);
    setMenuOpen(false);
  };

  // با غیرفعال‌شدن تب چت، منوی مدل و برگهٔ گفت‌وگوها بسته می‌شوند
  useEffect(() => {
    if (!active) {
      setMenuOpen(false);
      setSheetOpen(false);
    }
  }, [active]);

  /** ارسال گفتگو به مدل و دریافت پاسخ زنده */
  const run = async (history: Msg[]) => {
    const settings = loadApiSettings();
    if (!hasActiveKey(settings)) {
      notify(t("chat_no_key_title"), "error");
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    const mySeq = ++runSeqRef.current;
    // اگر کاربر وسط استریم گفت‌وگو را عوض کند، تکه‌های این اجرا دیگر روی گفت‌وگوی تازه نمی‌نشینند
    const apply = (updater: Msg[] | ((p: Msg[]) => Msg[])) => {
      if (runSeqRef.current === mySeq) setMsgs(updater as Msg[]);
    };

    const id = uid();
    apply([...history, { id, role: "assistant", content: "" }]);

    try {
      let truncated = false;
      await providerChat(
        settings,
        // پاسخ‌های «متوقف‌شده» ناتمام‌اند؛ به‌عنوان پاسخ کامل دوباره به مدل فرستاده نمی‌شوند
        history
          .filter((m) => !(m.role === "assistant" && m.stopped))
          .map(({ role, content }) => ({ role, content })),
        (tok) =>
          apply((prev) => prev.map((m) => (m.id === id ? { ...m, content: m.content + tok } : m))),
        ctrl.signal,
        (info) => {
          if (info.truncated) truncated = true;
        }
      );
      // پاسخ به‌خاطر سقف توکن/فیلتر بریده شده؛ «متوقف شد» می‌خورد تا کامل به نظر نرسد
      if (truncated) {
        apply((prev) => prev.map((m) => (m.id === id ? { ...m, stopped: true } : m)));
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        apply((prev) =>
          prev
            .map((m) => (m.id === id ? { ...m, stopped: true } : m))
            .filter((m) => m.id !== id || m.content.trim())
        );
        return;
      }
      // اگر بخشی از پاسخ رسیده بود، همان نگه داشته می‌شود و فقط خطا اعلام می‌شود
      apply((prev) =>
        prev
          .map((m) => (m.id === id ? { ...m, stopped: true } : m))
          .filter((m) => m.id !== id || m.content.trim())
      );
      notify(
        e instanceof ProviderError ? providerErrorMessage(e, t, providerById(settings.provider).name) : t("n_chat_error"),
        "error"
      );
    } finally {
      setBrokenSet(brokenModelIds(settings.provider));
      if (abortRef.current === ctrl) {
        abortRef.current = null;
        if (runSeqRef.current === mySeq) setBusy(false);
      }
    }
  };

  const send = async (text?: string) => {
    const value = (text ?? input).trim();
    if (!value || busy) return;
    // نبود کلید قبل از اضافه‌شدن پیام کاربر بررسی می‌شود تا پیام بی‌پاسخ در چت نماند
    if (!hasActiveKey(loadApiSettings())) {
      notify(t("chat_no_key_title"), "error");
      return;
    }
    setInput("");
    stickRef.current = true;
    const next: Msg[] = [...msgs, { id: uid(), role: "user", content: value }].slice(-CHAT_SAVE_LIMIT);
    setMsgs(next);
    await run(next);
    inputRef.current?.focus();
  };

  const stop = () => abortRef.current?.abort();

  const regenerate = async () => {
    if (busy) return;
    // آخرین پاسخ دستیار را حذف کن و دوباره بپرس
    let cut = msgs.length;
    while (cut > 0 && msgs[cut - 1].role === "assistant") cut--;
    const history = msgs.slice(0, cut);
    if (!history.length) return;
    setMsgs(history);
    await run(history);
  };

  const copyMsg = async (m: Msg) => {
    try {
      await navigator.clipboard.writeText(m.content);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = m.content;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(m.id);
    setTimeout(() => setCopied((c) => (c === m.id ? "" : c)), 1500);
  };

  const clear = () => {
    if (!armClear) {
      setArmClear(true);
      return;
    }
    abortRef.current?.abort();
    setMsgs([]);
    setArmClear(false);
    notify(t("n_chat_cleared"), "success");
  };

  /** جابه‌جایی بین گفت‌وگوها: اجرای جاری متوقف می‌شود و گفت‌وگوی فعلی اول ذخیره می‌شود */
  const switchConv = (id: string) => {
    setSheetOpen(false);
    setRenameId(null);
    setArmDelConv(null);
    if (id === storeRef.current.activeId) return;
    persist(msgsRef.current);
    runSeqRef.current++;
    abortRef.current?.abort();
    setBusy(false);
    const s = storeRef.current;
    const target = s.convs.find((c) => c.id === id);
    const next: ConvStore = { ...s, activeId: id };
    storeRef.current = next;
    setStore(next);
    saveStore(next);
    setMsgs(target?.msgs ?? []);
    setInput("");
    setArmClear(false);
    stickRef.current = true;
  };

  /** گفت‌وگوی تازه؛ اگر گفت‌وگوی فعلی خالی و بی‌نام دستی است، همان نگه داشته می‌شود */
  const newConv = () => {
    const s0 = storeRef.current;
    const cur = s0.convs.find((c) => c.id === s0.activeId);
    if (cur && cur.msgs.length === 0 && !cur.custom) {
      setSheetOpen(false);
      return;
    }
    persist(msgsRef.current);
    runSeqRef.current++;
    abortRef.current?.abort();
    setBusy(false);
    const conv: Conv = { id: uid(), title: "", custom: false, updatedAt: Date.now(), msgs: [] };
    let convs = [conv, ...storeRef.current.convs];
    if (convs.length > MAX_CONVS) {
      // سقف گفت‌وگوها: تازه‌ترین‌ها می‌مانند و بقیه حذف می‌شوند
      const keep = new Set(
        [...convs].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, MAX_CONVS).map((c) => c.id)
      );
      convs = convs.filter((c) => keep.has(c.id));
    }
    const next: ConvStore = { activeId: conv.id, convs };
    storeRef.current = next;
    setStore(next);
    saveStore(next);
    setMsgs([]);
    setInput("");
    setArmClear(false);
    stickRef.current = true;
    setSheetOpen(false);
    setRenameId(null);
  };

  /** حذف گفت‌وگو (دو ضربه‌ای)؛ اگر گفت‌وگوی فعال پاک شود، تازه‌ترین گفت‌وگوی باقی‌مانده فعال می‌شود */
  const deleteConv = (id: string) => {
    if (armDelConv !== id) {
      setArmDelConv(id);
      return;
    }
    setArmDelConv(null);
    const wasActive = id === storeRef.current.activeId;
    if (wasActive) {
      runSeqRef.current++;
      abortRef.current?.abort();
      setBusy(false);
    }
    let convs = storeRef.current.convs.filter((c) => c.id !== id);
    let activeId = storeRef.current.activeId;
    if (!convs.length) {
      const conv: Conv = { id: uid(), title: "", custom: false, updatedAt: Date.now(), msgs: [] };
      convs = [conv];
      activeId = conv.id;
    } else if (wasActive) {
      activeId = [...convs].sort((a, b) => b.updatedAt - a.updatedAt)[0].id;
    }
    const next: ConvStore = { activeId, convs };
    storeRef.current = next;
    setStore(next);
    saveStore(next);
    if (wasActive) {
      setMsgs(convs.find((c) => c.id === activeId)?.msgs ?? []);
      setInput("");
      setArmClear(false);
      stickRef.current = true;
    }
    if (renameId === id) setRenameId(null);
  };

  /** ذخیرهٔ نام دستی گفت‌وگو؛ نام خالی یعنی برگشت به عنوان خودکار */
  const saveRename = () => {
    if (!renameId) return;
    const val = renameVal.trim().replace(/\s+/g, " ").slice(0, 60);
    const convs = storeRef.current.convs.map((c) =>
      c.id === renameId
        ? val
          ? { ...c, title: val, custom: true }
          : { ...c, custom: false, title: autoTitle(c.msgs) }
        : c
    );
    const next: ConvStore = { ...storeRef.current, convs };
    storeRef.current = next;
    setStore(next);
    saveStore(next);
    setRenameId(null);
  };

  const menuBroken: ReadonlySet<string> = modelMenu ? brokenModelIds(modelMenu.pid) : new Set<string>();
  const orderedMenuList = modelMenu ? orderModelsWithBroken(modelMenu.list, menuBroken) : [];
  const selectedBroken = ready && brokenSet.has(activeModel(api));
  const switchToRecommended = () => {
    const ids = provider.models.filter((id) => !brokenSet.has(id));
    pickModel(recommendedModel(provider.id, ids.length ? ids : provider.models));
  };

  const suggestions = [t("chat_suggest_1"), t("chat_suggest_2"), t("chat_suggest_3")];
  const lastIsAssistant = msgs.length > 0 && msgs[msgs.length - 1].role === "assistant";

  return (
    <section id="chat" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-8 sm:px-6">
      <div className="flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_25px_70px_-25px_rgba(11,36,34,0.45)] ring-1 ring-pine-900/10 dark:bg-white/[0.04] dark:ring-white/10 dark:shadow-[0_25px_70px_-25px_rgba(0,0,0,0.8)]">
        {/* نوار بالا */}
        <div className="flex flex-col gap-3 border-b border-pine-900/8 p-4 sm:px-5 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-clay-500 to-clay-600 text-white shadow-lg shadow-clay-500/25">
              <MessageSquare className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-black text-pine-950 dark:text-white">{t("chat_title")}</p>
              <p className="truncate text-[12px] font-medium text-ink/50 dark:text-white/50">{t("chat_subtitle")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
          {ready && (
            <div className="relative min-w-0 flex-1">
              <button
                type="button"
                onClick={() => void openModelMenu()}
                title={t("chat_change_model")}
                aria-expanded={menuOpen}
                className="inline-flex w-full max-w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-[12px] font-black text-emerald-700 ring-1 ring-emerald-500/25 transition hover:bg-emerald-500/20 dark:text-emerald-400"
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: provider.color }} />
                <span className="truncate" dir="ltr">
                  {t("chat_model_badge", { provider: provider.name, model })}
                </span>
                <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 transition", menuOpen && "rotate-180")} />
              </button>
              {menuOpen && (
                <>
                  <button
                    type="button"
                    aria-hidden
                    tabIndex={-1}
                    className="fixed inset-0 z-20 cursor-default"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute end-0 z-30 mt-2 w-72 max-w-[85vw] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-pine-900/10 dark:bg-pine-950 dark:ring-white/10">
                    <div className="flex items-center gap-2 border-b border-pine-900/8 px-3.5 py-2.5 text-[11px] font-black text-ink/50 dark:border-white/10 dark:text-white/50">
                      <span>
                        {t("chat_change_model")} · {provider.name}
                      </span>
                      <span className="ms-auto inline-flex items-center gap-1.5">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            modelMenu?.live ? "bg-emerald-500" : "bg-gold-500"
                          )}
                        />
                        {modelMenu?.live ? t("chat_model_live") : t("chat_model_builtin")}
                      </span>
                    </div>
                    {modelsLoading || !modelMenu ? (
                      <p className="flex items-center gap-2 px-3.5 py-4 text-[12.5px] font-bold text-ink/60 dark:text-white/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("api_models_loading")}
                      </p>
                    ) : (
                      <div className="max-h-72 overflow-y-auto py-1">
                        {orderedMenuList.map((m, idx) => {
                          const isCurrent = m.id === activeModel(api);
                          const isRec =
                            m.id === recommendedModel(provider.id, modelMenu.list.map((x) => x.id));
                          const isBroken = menuBroken.has(m.id);
                          const firstBroken =
                            isBroken && (idx === 0 || !menuBroken.has(orderedMenuList[idx - 1].id));
                          return (
                            <Fragment key={m.id}>
                              {firstBroken && (
                                <p className="px-3.5 pb-1 pt-2.5 text-[10.5px] font-black text-red-500/80">
                                  {t("api_models_broken_group")}
                                </p>
                              )}
                            <button
                              type="button"
                              onClick={() => pickModel(m.id)}
                              className={cn(
                                "flex w-full items-center gap-2 px-3.5 py-2.5 text-start text-[13px] font-bold text-ink/80 transition hover:bg-pine-950/5 dark:text-white/80 dark:hover:bg-white/8",
                                isCurrent && "bg-pine-950/5 font-black dark:bg-white/8",
                                isBroken && "opacity-60"
                              )}
                            >
                              <span className="truncate" dir="ltr">
                                {m.id}
                              </span>
                              {isRec && (
                                <span className="shrink-0 rounded-full bg-gold-400 px-2 py-0.5 text-[9.5px] font-black text-pine-950">
                                  {t("api_recommended")}
                                </span>
                              )}
                              {m.free && (
                                <span className="shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-black text-emerald-600 ring-1 ring-emerald-500/40 dark:text-emerald-400">
                                  {t("api_free")}
                                </span>
                              )}
                              {isBroken && (
                                <span className="shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-black text-red-600 ring-1 ring-red-500/40 dark:text-red-400">
                                  {t("api_model_broken")}
                                </span>
                              )}
                              {isCurrent && <Check className="ms-auto h-4 w-4 shrink-0 text-clay-500" />}
                            </button>
                            </Fragment>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gold-400/15 px-3 py-2 text-[12px] font-black text-gold-600 ring-1 ring-gold-500/30 transition hover:bg-gold-400/25 dark:text-gold-400"
          >
            <List className="h-3.5 w-3.5" />
            {t("conv_title")}
            <span className="rounded-full bg-gold-400 px-1.5 py-0.5 text-[10px] font-black leading-none text-pine-950">
              {n(store.convs.length)}
            </span>
          </button>
          {msgs.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-black transition",
                armClear
                  ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                  : "bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white"
              )}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {armClear ? t("chat_clear_confirm") : t("chat_clear")}
            </button>
          )}
          </div>
        </div>

        {/* مدل انتخاب‌شده قبلاً خطای مدل داده: هشدار + تعویض یک‌لمسی */}
        {selectedBroken && (
          <div className="flex flex-wrap items-center gap-2 border-b border-red-500/20 bg-red-500/10 px-4 py-2.5 sm:px-5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
            <p className="text-[12.5px] font-bold text-red-600 dark:text-red-400">
              {t("chat_model_broken_warn", { model })}
            </p>
            <button
              type="button"
              onClick={switchToRecommended}
              className="ms-auto shrink-0 rounded-lg bg-red-500 px-3 py-1.5 text-[11.5px] font-black text-white transition hover:bg-red-600"
            >
              {t("chat_model_switch_rec")}
            </button>
          </div>
        )}

        {/* بدون کلید */}
        {!ready ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-3xl bg-pine-950 text-gold-400 dark:bg-gold-400 dark:text-pine-950">
              <KeyRound className="h-7 w-7" />
            </span>
            <p className="mt-4 text-[16px] font-black text-pine-950 dark:text-white">{t("chat_no_key_title")}</p>
            <p className="mt-2 max-w-md text-[13px] leading-7 text-ink/60 dark:text-white/60">{t("chat_no_key_desc")}</p>
            <button
              type="button"
              onClick={onSetupKey}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-clay-500 to-clay-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-clay-500/25 transition hover:-translate-y-0.5"
            >
              <Settings2 className="h-4 w-4" />
              {t("chat_setup_btn")}
            </button>
          </div>
        ) : (
          <>
            {/* پیام‌ها */}
            <div
              ref={listRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
              }}
              className="h-[52vh] min-h-[320px] overflow-y-auto scroll-smooth p-4 sm:p-5"
            >
              {msgs.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-3xl bg-pine-950/5 text-pine-800 dark:bg-white/8 dark:text-gold-400">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <p className="mt-4 text-[16px] font-black text-pine-950 dark:text-white">{t("chat_empty_title")}</p>
                  <p className="mt-1 max-w-sm text-[13px] leading-7 text-ink/50 dark:text-white/50">{t("chat_empty_desc")}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void send(s)}
                        className="rounded-full bg-cream px-4 py-2 text-[13px] font-bold text-pine-800 ring-1 ring-pine-900/10 transition hover:-translate-y-0.5 hover:bg-pine-950 hover:text-white dark:bg-white/6 dark:text-white/80 dark:ring-white/10 dark:hover:bg-gold-400 dark:hover:text-pine-950"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {msgs.map((m, i) => {
                      const mine = m.role === "user";
                      const streaming = busy && !mine && i === msgs.length - 1;
                      const rtl = m.content ? isRtl(m.content) : isFa;
                      return (
                        <motion.div
                          key={m.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className={cn("group flex items-end gap-2", mine ? "flex-row-reverse" : "flex-row")}
                        >
                          <span
                            className={cn(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                              mine
                                ? "bg-pine-950 text-white dark:bg-gold-400 dark:text-pine-950"
                                : "bg-gradient-to-br from-clay-500 to-clay-600 text-white"
                            )}
                            title={mine ? t("chat_you") : provider.name}
                          >
                            {mine ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                          </span>
                          <div className={cn("flex max-w-[85%] flex-col gap-1 sm:max-w-[75%]", mine ? "items-end" : "items-start")}>
                            <div
                              dir={rtl ? "rtl" : "ltr"}
                              className={cn(
                                "whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[14.5px] leading-8",
                                rtl ? "text-right" : "text-left",
                                mine
                                  ? "rounded-br-md bg-pine-950 text-white dark:bg-gold-400 dark:text-pine-950"
                                  : "rounded-bl-md bg-cream text-ink ring-1 ring-pine-900/8 dark:bg-white/8 dark:text-white dark:ring-white/10"
                              )}
                            >
                              {m.content}
                              {streaming && (
                                <span className="ms-1 inline-block h-4 w-[3px] animate-blink rounded-full bg-clay-500 align-middle" />
                              )}
                              {!m.content && streaming && (
                                <span className="inline-flex items-center gap-1.5 text-[13px] text-ink/50 dark:text-white/50">
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  {t("chat_thinking")}
                                </span>
                              )}
                              {m.stopped && (
                                <span className="ms-1 text-[11px] text-ink/40 dark:text-white/40">{t("chat_stopped")}</span>
                              )}
                            </div>
                            {!streaming && m.content && (
                              <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100 sm:opacity-0 [@media(hover:none)]:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => void copyMsg(m)}
                                  title={t("chat_copy_msg")}
                                  className="grid h-7 w-7 place-items-center rounded-lg text-ink/40 transition hover:bg-pine-950/5 hover:text-pine-950 dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"
                                >
                                  {copied === m.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                                {!mine && i === msgs.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={() => void regenerate()}
                                    title={t("chat_regenerate")}
                                    className="grid h-7 w-7 place-items-center rounded-lg text-ink/40 transition hover:bg-pine-950/5 hover:text-pine-950 dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* ورودی */}
            <div className="border-t border-pine-900/8 p-3 sm:p-4 dark:border-white/10">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    // Enter = خط جدید؛ ارسال فقط با دکمه یا Ctrl/⌘ + Enter
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  rows={1}
                  dir="auto"
                  placeholder={t("chat_placeholder")}
                  className="max-h-40 min-h-[48px] w-full flex-1 resize-none rounded-2xl border-2 border-pine-900/10 bg-cream px-4 py-3 text-base leading-6 text-ink outline-none transition placeholder:text-ink/30 focus:border-pine-700 dark:border-white/10 dark:bg-white/8 dark:text-white dark:placeholder:text-white/30 dark:focus:border-gold-400/60"
                />
                {busy ? (
                  <button
                    type="button"
                    onClick={stop}
                    title={t("chat_stop")}
                    aria-label={t("chat_stop")}
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500 text-white shadow-lg shadow-red-500/30 transition hover:bg-red-600 active:scale-95"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void send()}
                    disabled={!input.trim()}
                    title={t("chat_send")}
                    aria-label={t("chat_send")}
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-l from-clay-500 to-clay-600 text-white shadow-lg shadow-clay-500/25 transition hover:-translate-y-0.5 active:scale-95 disabled:translate-y-0 disabled:opacity-40"
                  >
                    <Send className={cn("h-5 w-5", isFa && "-scale-x-100")} />
                  </button>
                )}
              </div>
              {lastIsAssistant && !busy && (
                <p className="mt-2 text-[11px] font-medium text-ink/40 dark:text-white/40">
                  {t("chat_model_badge", { provider: provider.name, model })}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* برگهٔ فهرست گفت‌وگوها */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
              className="absolute inset-0 bg-pine-950/50 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 shadow-2xl ring-1 ring-pine-900/10 dark:bg-pine-900 dark:ring-white/15 sm:rounded-3xl"
              role="dialog"
              aria-modal="true"
              aria-label={t("conv_title")}
            >
              <div className="mb-1 flex items-center justify-between gap-3">
                <h3 className="text-base font-black text-pine-950 dark:text-white">{t("conv_title")}</h3>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={t("voice_close")}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine-950/5 text-pine-800 transition active:scale-95 dark:bg-white/10 dark:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={newConv}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-950 px-5 py-3.5 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 dark:bg-gold-400 dark:text-pine-950"
              >
                <Plus className="h-5 w-5" />
                {t("conv_new")}
              </button>
              <div className="mt-3 flex flex-col gap-2 overflow-y-auto">
                {[...store.convs]
                  .sort((a, b) => b.updatedAt - a.updatedAt)
                  .map((c) => {
                    const isActive = c.id === store.activeId;
                    if (renameId === c.id) {
                      return (
                        <div
                          key={c.id}
                          className="flex items-center gap-2 rounded-3xl bg-pine-950/[0.04] p-3 ring-1 ring-gold-500/50 dark:bg-white/[0.05]"
                        >
                          <input
                            autoFocus
                            value={renameVal}
                            onChange={(e) => setRenameVal(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveRename();
                              if (e.key === "Escape") setRenameId(null);
                            }}
                            placeholder={t("conv_name_ph")}
                            className="min-w-0 flex-1 rounded-xl border-2 border-pine-900/10 bg-white px-3 py-2.5 text-sm font-bold text-ink outline-none transition focus:border-pine-700 dark:border-white/10 dark:bg-white/8 dark:text-white dark:focus:border-gold-400/60"
                          />
                          <button
                            type="button"
                            onClick={saveRename}
                            title={t("conv_save")}
                            aria-label={t("conv_save")}
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white transition active:scale-95"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenameId(null)}
                            title={t("settings_cancel")}
                            aria-label={t("settings_cancel")}
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pine-950/5 text-ink/60 transition active:scale-95 dark:bg-white/10 dark:text-white/70"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    }
                    return (
                      <div
                        key={c.id}
                        onClick={() => switchConv(c.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            switchConv(c.id);
                          }
                        }}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-3xl p-3.5 ring-1 transition",
                          isActive
                            ? "bg-gold-400/10 ring-gold-500/50"
                            : "bg-pine-950/[0.03] ring-pine-900/8 hover:ring-pine-900/20 dark:bg-white/[0.04] dark:ring-white/10 dark:hover:ring-white/25"
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-black text-pine-950 dark:text-white">
                            {c.title || t("conv_untitled")}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-bold text-ink/45 dark:text-white/45">
                            {t("conv_msgs", { n: n(c.msgs.length) })} • {timeAgo(c.updatedAt, lang)}
                          </p>
                        </div>
                        {isActive && (
                          <span className="shrink-0 rounded-full bg-gold-400 px-2.5 py-1 text-[10.5px] font-black text-pine-950">
                            {t("conv_current")}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRenameVal(c.title);
                            setRenameId(c.id);
                          }}
                          title={t("conv_rename")}
                          aria-label={t("conv_rename")}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink/40 transition hover:bg-pine-950/5 hover:text-pine-950 active:scale-95 dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteConv(c.id);
                          }}
                          title={armDelConv === c.id ? t("conv_del_confirm") : t("delete")}
                          aria-label={t("delete")}
                          className={cn(
                            "grid h-10 w-10 shrink-0 place-items-center rounded-xl transition active:scale-95",
                            armDelConv === c.id
                              ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                              : "text-ink/40 hover:bg-red-500/10 hover:text-red-500 dark:text-white/40"
                          )}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
