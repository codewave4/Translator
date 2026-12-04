import { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { stopSpeak } from "../lib/translator";
import { useI18n } from "../lib/i18n";
import VoicePicker from "./VoicePicker";

interface VoiceSettingsProps {
  speechLang: string;
  langName: string;
  sampleText: string;
  onClose: () => void;
}

/** برگهٔ تنظیم صدا (فشار طولانی روی دکمهٔ بلندگو) — پوستهٔ گفتگو دور VoicePicker */
export default function VoiceSettings({
  speechLang,
  langName,
  sampleText,
  onClose,
}: VoiceSettingsProps) {
  const { t } = useI18n();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stopSpeak();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-pine-950/50 backdrop-blur-[2px]"
      />
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
        className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl ring-1 ring-pine-900/10 dark:bg-pine-900 dark:ring-white/15 sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-label={t("voice_settings")}
      >
        <div className="mb-1 flex items-center justify-between gap-3">
          <h3 className="text-base font-black text-pine-950 dark:text-white">
            {t("voice_settings")} · {langName}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("voice_close")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine-950/5 text-pine-800 transition active:scale-95 dark:bg-white/10 dark:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3">
          <VoicePicker speechLang={speechLang} sampleText={sampleText || langName} />
        </div>
      </motion.div>
    </div>
  );
}
