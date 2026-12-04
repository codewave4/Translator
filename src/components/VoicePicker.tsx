import { useEffect, useState } from "react";
import { Play, Square } from "lucide-react";
import {
  getVoicePref,
  listVoicesFor,
  saveVoicePref,
  speak,
  stopSpeak,
} from "../lib/translator";
import { useI18n } from "../lib/i18n";
import { cn } from "../utils/cn";

interface VoicePickerProps {
  speechLang: string;
  /** متن نمونه برای تست صدا؛ اگر خالی باشد نام زبان خوانده می‌شود */
  sampleText: string;
}

const RATES = [0.75, 1, 1.25, 1.5];

/**
 * انتخاب‌گر صدا و سرعت برای یک زبان — هم در برگهٔ تنظیم صدا (فشار طولانی)
 * استفاده می‌شود، هم در صفحهٔ تنظیمات برنامه.
 */
export default function VoicePicker({ speechLang, sampleText }: VoicePickerProps) {
  const { t } = useI18n();
  const prefix = speechLang.slice(0, 2).toLowerCase();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  const [sel, setSel] = useState<string | null>(
    () => getVoicePref(prefix).voiceURI ?? null
  );
  const [rate, setRate] = useState<number>(() => getVoicePref(prefix).rate ?? 1);
  const [testing, setTesting] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setVoices(null);
    setSel(getVoicePref(prefix).voiceURI ?? null);
    setRate(getVoicePref(prefix).rate ?? 1);
    void listVoicesFor(speechLang).then((v) => {
      if (alive) setVoices(v);
    });
    return () => {
      alive = false;
      stopSpeak();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speechLang]);

  const sample = (sampleText.trim() || speechLang).slice(0, 140);

  const test = (key: string, voiceURI?: string, forceAuto = false) => {
    if (testing) {
      stopSpeak();
      setTesting(null);
      if (testing === key) return;
    }
    setTesting(key);
    speak(sample, speechLang, () => setTesting(null), {
      rate,
      ...(voiceURI ? { voiceURI } : {}),
      // تست ردیف «خودکار» باید انتخاب واقعیِ خودکار را پخش کند، نه صدای ذخیره‌شده را
      ...(forceAuto ? { forceAuto: true } : {}),
    });
  };

  const choose = (uri: string | null) => {
    setSel(uri);
    saveVoicePref(prefix, { voiceURI: uri ?? undefined });
  };

  const chooseRate = (r: number) => {
    setRate(r);
    saveVoicePref(prefix, { rate: r });
  };

  const rateLabel = (r: number) =>
    r === 0.75
      ? t("speed_slow")
      : r === 1
        ? t("speed_normal")
        : r === 1.25
          ? t("speed_fast")
          : t("speed_vfast");

  const radio = (on: boolean) => (
    <span
      className={cn(
        "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition",
        on
          ? "border-pine-800 dark:border-gold-400"
          : "border-pine-950/25 dark:border-white/30"
      )}
    >
      {on && <span className="h-2.5 w-2.5 rounded-full bg-pine-800 dark:bg-gold-400" />}
    </span>
  );

  const testBtn = (key: string, voiceURI?: string, forceAuto = false) => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        test(key, voiceURI, forceAuto);
      }}
      title={t("voice_test")}
      aria-label={t("voice_test")}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-400/25 text-gold-600 ring-1 ring-gold-500/40 transition active:scale-95 dark:bg-gold-400/15 dark:text-gold-400"
    >
      {testing === key ? (
        <Square className="h-3.5 w-3.5" />
      ) : (
        <Play className="h-4 w-4" />
      )}
    </button>
  );

  const rowCls = (on: boolean) =>
    cn(
      "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start ring-1 transition",
      on
        ? "bg-pine-950/5 ring-pine-800/40 dark:bg-white/10 dark:ring-gold-400/50"
        : "bg-transparent ring-pine-950/10 hover:bg-pine-950/[0.03] dark:ring-white/12 dark:hover:bg-white/5"
    );

  return (
    <div>
      <p className="mb-2 text-xs font-extrabold text-pine-950/50 dark:text-white/50">
        {t("voice_voice")}
      </p>
      <div className="space-y-2">
        <div className={rowCls(sel === null)}>
          <button
            type="button"
            onClick={() => choose(null)}
            className="flex min-w-0 flex-1 items-center gap-3 text-start"
          >
            {radio(sel === null)}
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold text-pine-950 dark:text-white">
                {t("voice_auto")}
              </span>
              <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                {speechLang}
              </span>
            </span>
          </button>
          {testBtn("auto", undefined, true)}
        </div>

        {voices === null && (
          <p className="px-1 py-2 text-[13px] font-semibold text-pine-950/50 dark:text-white/50">
            {t("voice_loading")}
          </p>
        )}
        {voices !== null && voices.length === 0 && (
          <p className="px-1 py-2 text-[13px] font-semibold text-pine-950/50 dark:text-white/50">
            {t("voice_none")}
          </p>
        )}
        {(voices ?? []).map((v) => (
          <div key={v.voiceURI} className={rowCls(sel === v.voiceURI)}>
            <button
              type="button"
              onClick={() => choose(v.voiceURI)}
              className="flex min-w-0 flex-1 items-center gap-3 text-start"
            >
              {radio(sel === v.voiceURI)}
              <span className="min-w-0">
                <span dir="auto" className="block truncate text-sm font-extrabold text-pine-950 dark:text-white">
                  {v.name}
                </span>
                <span className="block text-[11px] font-semibold text-pine-950/50 dark:text-white/50">
                  {v.lang}
                </span>
              </span>
            </button>
            {testBtn(v.voiceURI, v.voiceURI)}
          </div>
        ))}
      </div>

      <p className="mb-2 mt-5 text-xs font-extrabold text-pine-950/50 dark:text-white/50">
        {t("voice_speed")}
      </p>
      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-pine-950/5 p-1 dark:bg-white/8">
        {RATES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => chooseRate(r)}
            className={cn(
              "rounded-xl py-2 text-[13px] font-extrabold transition",
              rate === r
                ? "bg-pine-950 text-white dark:bg-gold-400 dark:text-pine-950"
                : "text-pine-950/55 hover:text-pine-950 dark:text-white/55 dark:hover:text-white"
            )}
          >
            {rateLabel(r)}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => test("main", sel ?? undefined)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-950 py-3 text-sm font-black text-white transition active:scale-[0.99] dark:bg-gold-400 dark:text-pine-950"
      >
        {testing === "main" ? (
          <Square className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
        {t("voice_test")}
      </button>
    </div>
  );
}
