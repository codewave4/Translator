import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, History, RotateCcw, Star, Trash2 } from "lucide-react";
import { timeAgo, type HistoryItem, type Notify } from "../lib/translator";
import { useI18n } from "../lib/i18n";
import { cn } from "../utils/cn";

interface Props {
  items: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onToggleFav: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteMany?: (ids: string[]) => void;
  onClear: () => void;
  notify: Notify;
}

export default function HistoryPanel({
  items,
  onRestore,
  onToggleFav,
  onDelete,
  onDeleteMany,
  onClear,
  notify,
}: Props) {
  const { t, n, ln, lang } = useI18n();
  const [tab, setTab] = useState<"all" | "fav">("all");
  const [armClear, setArmClear] = useState(false);
  /** حالت انتخاب چندتایی: با زدن دکمهٔ حذفِ یک کارت باز می‌شود و همان کارت، انتخاب اول است */
  const [selMode, setSelMode] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  /** تاریخچه پیش‌فرض بسته است؛ با کلیک روی سربرگ باز/بسته می‌شود */
  const [open, setOpen] = useState(false);

  // لینک «تاریخچه» در هدر (#history) هم بخش را باز کند
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#history") setOpen(true);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  useEffect(() => {
    if (!armClear) return;
    const tm = setTimeout(() => setArmClear(false), 3000);
    return () => clearTimeout(tm);
  }, [armClear]);

  // با بسته‌شدن بخش یا خالی‌شدن فهرست، حالت انتخاب هم بسته می‌شود
  useEffect(() => {
    if (!open || items.length === 0) {
      setSelMode(false);
      setSelected(new Set());
    }
  }, [open, items.length]);

  const enterSel = (id: string) => {
    setSelMode(true);
    setSelected(new Set([id]));
  };
  const toggleSel = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const exitSel = () => {
    setSelMode(false);
    setSelected(new Set());
  };
  const deleteSelected = () => {
    if (selected.size === 0) return;
    const ids = [...selected];
    if (onDeleteMany) onDeleteMany(ids);
    else ids.forEach((id) => onDelete(id));
    notify(t("hist_deleted_n", { n: n(ids.length) }), "success");
    exitSel();
  };

  const favs = items.filter((i) => i.fav);
  const list = tab === "all" ? items : favs;

  // گروه‌بندی بر اساس روز (امروز / دیروز / قدیمی‌تر) روی همان فهرست فیلترشده
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const t0 = dayStart.getTime();
  const y0 = t0 - 86_400_000;
  const groups = [
    { key: "today", label: t("hist_today"), items: list.filter((h) => h.time >= t0) },
    { key: "yesterday", label: t("hist_yesterday"), items: list.filter((h) => h.time >= y0 && h.time < t0) },
    { key: "older", label: t("hist_older"), items: list.filter((h) => h.time < y0) },
  ].filter((g) => g.items.length > 0);
  // سرفصل‌ها و کارت‌ها در یک آرایهٔ تخت می‌آیند تا کارت‌ها فرزند مستقیم AnimatePresence بمانند و انیمیشن خروجشان کار کند
  const rows: (
    | { type: "head"; key: string; label: string }
    | { type: "item"; key: string; h: HistoryItem }
  )[] = [];
  for (const g of groups) {
    rows.push({ type: "head", key: `head-${g.key}`, label: g.label });
    for (const h of g.items) rows.push({ type: "item", key: h.id, h });
  }

  return (
    <section id="history" className="scroll-mt-24 pt-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="history-body"
          className="flex items-center gap-2.5 text-xl font-black text-pine-950 dark:text-white"
        >
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-pine-950 text-gold-400 dark:bg-gold-400 dark:text-pine-950">
            <History className="h-5 w-5" />
          </span>
          {t("history_title")}
          <span className="rounded-full bg-pine-950/6 px-3 py-1 text-xs font-black text-ink/55 dark:bg-white/10 dark:text-white/60">
            {n(items.length)}
          </span>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-ink/40 transition-transform duration-300 dark:text-white/40",
              open && "rotate-180"
            )}
          />
        </button>
        {items.length > 0 && (
          <button
            onClick={() => {
              if (armClear) {
                onClear();
                setArmClear(false);
              } else {
                setArmClear(true);
                notify(t("n_confirm_clear"), "info");
              }
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-4 py-3 text-[13px] font-black transition",
              armClear
                ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                : "bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white"
            )}
          >
            <Trash2 className="h-4 w-4" />
            {armClear ? t("clear_confirm") : t("clear_all")}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="history-body"
            key="history-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
      <div className="mt-4 flex gap-2">
        {(
          [
            { key: "all", label: t("tab_all", { n: n(items.length) }) },
            { key: "fav", label: t("tab_fav", { n: n(favs.length) }) },
          ] as const
        ).map((tb) => (
          <button
            key={tb.key}
            onClick={() => setTab(tb.key)}
            className={cn(
              "rounded-full px-5 py-3 text-sm font-black transition",
              tab === tb.key
                ? "bg-pine-950 text-white shadow-md dark:bg-gold-400 dark:text-pine-950"
                : "bg-white text-ink/55 ring-1 ring-pine-900/10 hover:text-pine-950 dark:bg-white/6 dark:text-white/60 dark:ring-white/10 dark:hover:text-white"
            )}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-3xl border-2 border-dashed border-pine-900/12 px-6 py-14 text-center dark:border-white/12">
          <span className="grid h-16 w-16 place-items-center rounded-3xl bg-pine-950/5 text-pine-800 dark:bg-white/8 dark:text-gold-400">
            {tab === "fav" ? <Star className="h-7 w-7" /> : <History className="h-7 w-7" />}
          </span>
          <p className="mt-4 text-[15px] font-black text-pine-950 dark:text-white">
            {tab === "fav" ? t("empty_fav_title") : t("empty_all_title")}
          </p>
          <p className="mt-1 max-w-sm text-sm leading-7 text-ink/50 dark:text-white/50">
            {tab === "fav" ? t("empty_fav_desc") : t("empty_all_desc")}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {rows.map((r) => {
              if (r.type === "head") {
                return (
                  <motion.div
                    key={r.key}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="col-span-full flex items-center gap-3"
                  >
                    <span className="text-[12.5px] font-black text-ink/45 dark:text-white/45">
                      {r.label}
                    </span>
                    <span className="h-px flex-1 bg-pine-900/10 dark:bg-white/10" />
                  </motion.div>
                );
              }
              const h = r.h;
              return (
              <motion.article
                key={h.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                onClick={() => (selMode ? toggleSel(h.id) : onRestore(h))}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  // فقط وقتی فوکوس روی خود کارت است (نه دکمه‌های داخلش) عمل انجام می‌شود
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (selMode) toggleSel(h.id);
                    else onRestore(h);
                  }
                }}
                className={cn(
                  "group relative cursor-pointer rounded-[22px] bg-white px-[15px] py-[13px] shadow-sm ring-1 ring-pine-900/8 transition hover:-translate-y-1 hover:shadow-lg hover:ring-clay-500/30 dark:bg-white/[0.04] dark:ring-white/10 dark:hover:ring-gold-400/30",
                  selMode &&
                    selected.has(h.id) &&
                    "ring-2 ring-gold-400 hover:ring-gold-400 dark:ring-gold-400 dark:hover:ring-gold-400"
                )}
              >
                {selMode && (
                  <span
                    style={{ insetInlineStart: -6 }}
                    className={cn(
                      "absolute -top-2.5 z-10 grid h-7 w-7 place-items-center rounded-full shadow-lg",
                      selected.has(h.id)
                        ? "bg-gold-400 text-pine-950"
                        : "bg-pine-900 text-transparent ring-2 ring-white/40 dark:bg-pine-950"
                    )}
                  >
                    <Check className="h-4 w-4" strokeWidth={3.2} />
                  </span>
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-black">
                    <span className="rounded-full bg-pine-950/6 px-2.5 py-1 text-pine-800 dark:bg-white/10 dark:text-white">
                      {h.src === "auto" ? t("auto_detect") : ln(h.src)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink/35 rtl:rotate-180 dark:text-white/35" />
                    <span className="rounded-full bg-clay-500/10 px-2.5 py-1 text-clay-600 dark:text-clay-400">
                      {ln(h.tgt)}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-ink/55 dark:text-white/55">
                    {timeAgo(h.time, lang)}
                  </span>
                </div>
                <p dir="auto" className="mt-1.5 line-clamp-2 text-[13px] leading-[1.7] font-medium text-ink/70 dark:text-white/70">
                  {h.sourceText}
                </p>
                <p dir="auto" className="mt-0.5 line-clamp-2 text-[14px] leading-[1.75] font-bold text-pine-950 dark:text-white">
                  {h.translatedText}
                </p>
                <div className="mt-2 flex items-center gap-1.5 border-t border-dashed border-pine-900/10 pt-2 dark:border-white/10">
                  <span className="flex items-center gap-1.5 text-xs font-black text-clay-600 dark:text-gold-400">
                    <RotateCcw className="h-4 w-4 transition-transform group-hover:-rotate-180" />
                    {t("reuse")}
                  </span>
                  {!selMode && (
                  <span className="ms-auto flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFav(h.id);
                      }}
                      title={h.fav ? t("fav_remove") : t("fav_add")}
                      aria-label={t("favorite")}
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-xl transition active:scale-90",
                        h.fav
                          ? "bg-gold-400/20 text-gold-500"
                          : "text-ink/35 hover:bg-gold-400/15 hover:text-gold-500 dark:text-white/35"
                      )}
                    >
                      <Star className={cn("h-4 w-4", h.fav && "fill-gold-400 text-gold-400")} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        enterSel(h.id);
                      }}
                      title={t("delete")}
                      aria-label={t("delete")}
                      className="grid h-9 w-9 place-items-center rounded-xl text-ink/35 transition hover:bg-red-500/10 hover:text-red-500 active:scale-90 dark:text-white/35"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </span>
                  )}
                </div>
              </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* نوار حذف گروهی در حالت انتخاب چندتایی */}
      <AnimatePresence>
        {selMode && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-xl items-center gap-2.5 rounded-3xl bg-pine-950/[0.97] p-3 shadow-2xl ring-1 ring-white/15 dark:bg-pine-900"
          >
            <span className="whitespace-nowrap ps-1 text-[13px] font-black text-white">
              {t("hist_selected_n", { n: n(selected.size) })}
            </span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={exitSel}
              className="whitespace-nowrap rounded-2xl bg-white/10 px-3.5 py-2.5 text-[12.5px] font-black text-white/85 transition active:scale-95"
            >
              {t("settings_cancel")}
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              disabled={selected.size === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl bg-red-500 px-3.5 py-2.5 text-[12.5px] font-black text-white shadow-lg shadow-red-500/25 transition active:scale-95 disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
              {t("hist_delete_selected")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
