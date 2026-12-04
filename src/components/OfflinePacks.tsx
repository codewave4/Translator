import { useEffect, useState } from "react";
import { Check, Download, Loader2, Trash2 } from "lucide-react";
import { LANGUAGES, type Notify } from "../lib/translator";
import {
  deleteLanguageModel,
  downloadLanguageModel,
  isLanguageDownloaded,
  offlineSupported,
} from "../lib/offline";
import { useI18n } from "../lib/i18n";

type PackState = "check" | "no" | "yes" | "busy";

/** بخش «ترجمهٔ آفلاین» در تنظیمات اپ اندروید: بستهٔ هر زبان (مدل ML Kit)
 *  جدا دانلود و حذف می‌شود. فقط داخل اپ رندر می‌شود. */
export default function OfflinePacks({ notify }: { notify: Notify }) {
  const { t, ln } = useI18n();
  const langs = LANGUAGES.filter((l) => offlineSupported(l.code));
  const [state, setState] = useState<Record<string, PackState>>({});

  useEffect(() => {
    let dead = false;
    (async () => {
      for (const l of langs) {
        try {
          const d = await isLanguageDownloaded(l.code);
          if (!dead) setState((p) => ({ ...p, [l.code]: d ? "yes" : "no" }));
        } catch {
          if (!dead) setState((p) => ({ ...p, [l.code]: "no" }));
        }
      }
    })();
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = async (code: string) => {
    setState((p) => ({ ...p, [code]: "busy" }));
    try {
      await downloadLanguageModel(code);
      const d = await isLanguageDownloaded(code);
      setState((p) => ({ ...p, [code]: d ? "yes" : "no" }));
      if (!d) notify(t("off_err"), "error");
    } catch {
      setState((p) => ({ ...p, [code]: "no" }));
      notify(t("off_err"), "error");
    }
  };

  const remove = async (code: string) => {
    setState((p) => ({ ...p, [code]: "busy" }));
    try {
      await deleteLanguageModel(code);
      const d = await isLanguageDownloaded(code);
      setState((p) => ({ ...p, [code]: d ? "yes" : "no" }));
    } catch {
      setState((p) => ({ ...p, [code]: "yes" }));
      notify(t("off_err"), "error");
    }
  };

  return (
    <section className="mt-7">
      <h2 className="mb-2.5 px-1 text-xs font-extrabold text-pine-950/50 dark:text-white/50">
        {t("off_title")}
      </h2>
      <div className="space-y-2 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-pine-900/10 dark:bg-pine-900 dark:ring-white/10">
        <p className="px-2 pb-1 pt-1 text-[13px] leading-6 text-ink/55 dark:text-white/55">
          {t("off_note")}
        </p>
        {langs.map((l) => {
          const st = state[l.code] ?? "check";
          return (
            <div key={l.code} className="flex items-center gap-3 rounded-2xl px-2 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-pine-950 dark:text-white">
                  {ln(l.code)}
                </p>
                <p className="text-xs font-bold text-ink/45 dark:text-white/45">
                  {t("off_size")}
                </p>
              </div>
              {st === "yes" ? (
                <>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-black text-emerald-600 dark:text-emerald-400">
                    <Check className="h-4 w-4" />
                    {t("off_downloaded")}
                  </span>
                  <button
                    type="button"
                    onClick={() => void remove(l.code)}
                    title={t("delete")}
                    aria-label={t("delete")}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink/35 transition hover:bg-red-500/10 hover:text-red-500 dark:text-white/35"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              ) : st === "busy" ? (
                <span className="inline-flex shrink-0 items-center gap-2 text-[13px] font-black text-clay-500 dark:text-gold-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("off_downloading")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void download(l.code)}
                  disabled={st === "check"}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-pine-950 px-4 py-2.5 text-[13px] font-black text-white transition hover:bg-clay-600 disabled:opacity-40 dark:bg-gold-400 dark:text-pine-950 dark:hover:bg-gold-500"
                >
                  <Download className="h-4 w-4" />
                  {t("off_download")}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
