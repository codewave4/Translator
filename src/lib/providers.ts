/* ============================================================
   موتورهای هوش مصنوعی با کلید اختصاصی کاربر
   همه درخواست‌ها مستقیم از مرورگر به سرویس می‌روند (بدون سرور واسطه).
   کلیدها فقط در localStorage مرورگر کاربر ذخیره می‌شوند.
   ============================================================ */

import { readLS, writeLS } from "./storage";

export type ProviderId =
  | "gemini"
  | "openai"
  | "groq"
  | "openrouter"
  | "mistral"
  | "deepseek"
  | "cerebras"
  | "together"
  | "xai"
  | "fireworks"
  | "sambanova";

/** شناسه مجازی دکمه «سرویس‌های بیشتر» — سرویس واقعی از روی کلید تشخیص داده می‌شود */
export const MORE = "more" as const;
export type ProviderChoice = ProviderId | typeof MORE;

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  /** آیا پلن رایگان دارد؟ */
  free: boolean;
  /** صفحه ساخت کلید */
  keyUrl: string;
  /** پیشوند معمول کلید — فقط برای راهنمایی کاربر */
  keyHint: string;
  models: string[];
  /** endpoint سازگار با OpenAI (برای همه به‌جز Gemini) */
  endpoint?: string;
  /** رنگ نشان */
  color: string;
  /** الگوی تشخیص کلید (برای «سرویس‌های بیشتر») */
  keyPattern?: RegExp;
  /** true = فقط از طریق دکمه «سرویس‌های بیشتر» در دسترس است */
  hidden?: boolean;
}

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    free: true,
    keyUrl: "https://aistudio.google.com/app/apikey",
    keyHint: "AIza…",
    models: ["gemini-2.5-flash", "gemini-2.5-flash-lite"],
    color: "#4285F4",
  },
  {
    id: "openai",
    name: "OpenAI",
    free: false,
    keyUrl: "https://platform.openai.com/api-keys",
    keyHint: "sk-…",
    models: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1"],
    endpoint: "https://api.openai.com/v1/chat/completions",
    color: "#10A37F",
  },
  {
    id: "groq",
    name: "Groq",
    free: true,
    keyUrl: "https://console.groq.com/keys",
    keyHint: "gsk_…",
    models: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    color: "#F55036",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    free: true,
    keyUrl: "https://openrouter.ai/settings/keys",
    keyHint: "sk-or-…",
    models: [
      "openrouter/auto",
      "meta-llama/llama-3.3-70b-instruct:free",
      "qwen/qwen3-235b-a22b:free",
      "mistralai/mistral-small-3.2-24b-instruct:free",
      "openai/gpt-4o-mini",
      "anthropic/claude-3.5-haiku",
      "deepseek/deepseek-chat",
    ],
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    color: "#7C3AED",
  },
  {
    id: "mistral",
    name: "Mistral",
    free: true,
    keyUrl: "https://console.mistral.ai/api-keys",
    keyHint: "…",
    models: ["mistral-small-latest", "open-mistral-nemo", "mistral-large-latest"],
    endpoint: "https://api.mistral.ai/v1/chat/completions",
    color: "#F97316",
  },

  /* ----- سرویس‌های بیشتر (تشخیص خودکار از روی کلید) ----- */
  {
    id: "cerebras",
    name: "Cerebras",
    free: true,
    keyUrl: "https://cloud.cerebras.ai/",
    keyHint: "csk-…",
    models: ["gpt-oss-120b", "qwen-3.8-27b"],
    endpoint: "https://api.cerebras.ai/v1/chat/completions",
    color: "#F15A29",
    keyPattern: /^csk-[A-Za-z0-9_-]{20,}$/,
    hidden: true,
  },
  {
    id: "xai",
    name: "xAI (Grok)",
    free: false,
    keyUrl: "https://console.x.ai/",
    keyHint: "xai-…",
    models: ["grok-4.3", "grok-4.7"],
    endpoint: "https://api.x.ai/v1/chat/completions",
    color: "#111111",
    keyPattern: /^xai-[A-Za-z0-9]{20,}$/,
    hidden: true,
  },
  {
    id: "fireworks",
    name: "Fireworks AI",
    free: true,
    keyUrl: "https://fireworks.ai/account/api-keys",
    keyHint: "fw_…",
    models: [
      "accounts/fireworks/models/llama-v3p3-70b-instruct",
      "accounts/fireworks/models/llama-v3p1-8b-instruct",
      "accounts/fireworks/models/qwen2p5-72b-instruct",
    ],
    endpoint: "https://api.fireworks.ai/inference/v1/chat/completions",
    color: "#6720FF",
    keyPattern: /^fw_[A-Za-z0-9]{16,}$/,
    hidden: true,
  },
  {
    id: "together",
    name: "Together AI",
    free: true,
    keyUrl: "https://api.together.xyz/settings/api-keys",
    keyHint: "tgp_v1_… / hex",
    models: [
      "meta-models/Muse-Glimmer-30B",
      "Qwen/Qwen2.5-72B-Instruct-Turbo",
    ],
    endpoint: "https://api.together.xyz/v1/chat/completions",
    color: "#0F6FFF",
    keyPattern: /^(tgp_v1_[A-Za-z0-9_-]{20,}|[a-f0-9]{64})$/,
    hidden: true,
  },
  {
    id: "sambanova",
    name: "SambaNova",
    free: true,
    keyUrl: "https://cloud.sambanova.ai/apis",
    keyHint: "xxxxxxxx-xxxx-…",
    models: ["Meta-Llama-3.3-70B-Instruct", "Meta-Llama-3.1-8B-Instruct", "DeepSeek-V3-0324"],
    endpoint: "https://api.sambanova.ai/v1/chat/completions",
    color: "#EE4C2C",
    keyPattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    hidden: true,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    free: false,
    keyUrl: "https://platform.deepseek.com/api_keys",
    keyHint: "sk-…",
    models: ["deepseek-chat", "deepseek-reasoner"],
    endpoint: "https://api.deepseek.com/chat/completions",
    color: "#4D6BFE",
    // کلید DeepSeek: sk- + ۳۲ کاراکتر هگز (بدون sk-proj- یا sk-or-)
    keyPattern: /^sk-[a-f0-9]{32}$/,
    hidden: true,
  },
];

/** سرویس‌هایی که به‌عنوان دکمه جداگانه نمایش داده می‌شوند */
export const MAIN_PROVIDERS = PROVIDERS.filter((p) => !p.hidden);
/** سرویس‌هایی که زیر دکمه «سرویس‌های بیشتر» هستند */
export const MORE_PROVIDERS = PROVIDERS.filter((p) => p.hidden);

export const providerById = (id: string): ProviderInfo =>
  PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

export const isProviderId = (v: string): v is ProviderId =>
  PROVIDERS.some((p) => p.id === v);

/** تشخیص سرویس از روی شکل کلید (فقط بین «سرویس‌های بیشتر») */
export function detectMoreProvider(key: string): ProviderInfo | null {
  const k = key.trim();
  if (!k) return null;
  return MORE_PROVIDERS.find((p) => p.keyPattern?.test(k)) ?? null;
}

/* ---------------- لحن ترجمهٔ هوش مصنوعی ---------------- */

export type ToneId = "default" | "formal" | "friendly" | "colloquial" | "literary";

export const TONES: { id: ToneId; label: { fa: string; en: string }; prompt: string }[] = [
  { id: "default", label: { fa: "پیش‌فرض", en: "Default" }, prompt: "" },
  {
    id: "formal",
    label: { fa: "رسمی", en: "Formal" },
    prompt:
      "Use a formal, respectful tone suitable for official documents and business correspondence.",
  },
  {
    id: "friendly",
    label: { fa: "صمیمی", en: "Friendly" },
    prompt: "Use a warm, friendly tone, as if writing to a good friend.",
  },
  {
    id: "colloquial",
    label: { fa: "محاوره‌ای", en: "Colloquial" },
    prompt:
      "Use a colloquial, everyday spoken tone — the way people actually talk, not formal written language.",
  },
  {
    id: "literary",
    label: { fa: "ادبی", en: "Literary" },
    prompt: "Use an elegant, literary tone with refined and expressive wording.",
  },
];

export const isToneId = (v: unknown): v is ToneId => TONES.some((x) => x.id === v);

export const tonePrompt = (id: ToneId): string =>
  TONES.find((x) => x.id === id)?.prompt ?? "";

/* ---------------- ذخیره‌سازی تنظیمات ---------------- */

export interface ApiSettings {
  provider: ProviderId;
  /** کلید هر سرویس جداگانه ذخیره می‌شود تا با تعویض سرویس از بین نرود */
  keys: Partial<Record<ProviderId, string>>;
  models: Partial<Record<ProviderId, string>>;
  /** لحن ترجمهٔ هوش مصنوعی (فقط روی پرامپت مدل اثر می‌گذارد) */
  tone: ToneId;
}

const KEY = "salam-tr-api-v1";

/** فقط مقادیر رشته‌ای نقشه نگه داشته می‌شوند؛ مقدار خراب/دست‌کاری‌شده ساکت دور ریخته می‌شود */
function stringMap(v: unknown): Partial<Record<ProviderId, string>> {
  if (!v || typeof v !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (typeof val === "string") out[k] = val;
  }
  return out as Partial<Record<ProviderId, string>>;
}

export function loadApiSettings(): ApiSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && typeof v === "object") {
      return {
        provider: isProviderId(v.provider) ? v.provider : "gemini",
        keys: stringMap(v.keys),
        models: stringMap(v.models),
        tone: isToneId(v.tone) ? v.tone : "default",
      };
    }
  } catch {
    /* noop */
  }
  return { provider: "gemini", keys: {}, models: {}, tone: "default" };
}

export function saveApiSettings(s: ApiSettings) {
  writeLS(KEY, JSON.stringify(s));
}

/* ---------- مدل‌های مشکل‌دار: از خطای واقعیِ «مدل» یاد گرفته می‌شود ----------
   فقط خطای نوع model (پیدا نشد / حذف شده) علامت می‌زند؛ خطاهای موقت
   (سقف مصرف، اعتبار، شبکه، کلید) هرگز مدلی را مشکل‌دار نمی‌کنند.
   یک موفقیت بعدی، علامت را پاک می‌کند (مدل ممکن است برگشته باشد). */

const BROKEN_KEY = "salam-tr-broken-models-v1";
type BrokenMap = Record<string, Record<string, number>>;

export function loadBrokenModels(): BrokenMap {
  try {
    const v = JSON.parse(readLS(BROKEN_KEY) ?? "null");
    if (!v || typeof v !== "object") return {};
    const out: BrokenMap = {};
    for (const [pid, models] of Object.entries(v as Record<string, unknown>)) {
      if (!models || typeof models !== "object") continue;
      const rec: Record<string, number> = {};
      for (const [mid, ts] of Object.entries(models as Record<string, unknown>)) {
        if (typeof ts === "number") rec[mid] = ts;
      }
      if (Object.keys(rec).length) out[pid] = rec;
    }
    return out;
  } catch {
    return {};
  }
}

export function brokenModelIds(provider: ProviderId): Set<string> {
  return new Set(Object.keys(loadBrokenModels()[provider] ?? {}));
}

export function markModelBroken(provider: ProviderId, model: string) {
  if (!model) return;
  const all = loadBrokenModels();
  const rec = { ...(all[provider] ?? {}) };
  if (rec[model]) return;
  rec[model] = Date.now();
  all[provider] = rec;
  writeLS(BROKEN_KEY, JSON.stringify(all));
}

export function clearModelBroken(provider: ProviderId, model: string) {
  const all = loadBrokenModels();
  if (!all[provider]?.[model]) return;
  const rec = { ...all[provider] };
  delete rec[model];
  if (Object.keys(rec).length) all[provider] = rec;
  else delete all[provider];
  writeLS(BROKEN_KEY, JSON.stringify(all));
}

/** مدل‌های سالم اول (با همان ترتیب خودشان)، مشکل‌دارها آخر */
export function orderModelsWithBroken<T extends { id: string }>(list: T[], broken: Set<string>): T[] {
  if (!broken.size) return list;
  return [...list.filter((m) => !broken.has(m.id)), ...list.filter((m) => broken.has(m.id))];
}

export const activeKey = (s: ApiSettings): string => (s.keys[s.provider] ?? "").trim();
export const activeModel = (s: ApiSettings): string =>
  (s.models[s.provider] ?? "").trim() || providerById(s.provider).models[0];
export const hasActiveKey = (s: ApiSettings): boolean => activeKey(s).length > 0;

/** نام کوتاه مدل برای نمایش (بدون پیشوند سازنده و پسوند :free) */
export function shortModel(model: string): string {
  return model.split("/").pop()?.replace(/:free$/, "") ?? model;
}

/* ---------------- خطاها ---------------- */

export type ProviderErrorKind = "unauthorized" | "ratelimit" | "balance" | "model" | "network" | "generic";

export class ProviderError extends Error {
  kind: ProviderErrorKind;
  constructor(kind: ProviderErrorKind, detail?: string) {
    super(detail ?? kind);
    this.kind = kind;
  }
}

const isAbort = (e: unknown) => (e as Error)?.name === "AbortError";

function kindFromStatus(status: number): ProviderErrorKind {
  if (status === 401 || status === 403) return "unauthorized";
  if (status === 402) return "balance";
  if (status === 429) return "ratelimit";
  if (status === 404) return "model";
  return "generic";
}

/* ---------------- پرامپت ترجمه ---------------- */

const LANG_NAMES: Record<string, string> = {
  fa: "Persian (Farsi)", en: "English", ar: "Arabic", tr: "Turkish", fr: "French",
  de: "German", es: "Spanish", it: "Italian", ru: "Russian", zh: "Chinese (Simplified)",
  ja: "Japanese", ko: "Korean", hi: "Hindi", pt: "Portuguese", nl: "Dutch", sv: "Swedish",
  pl: "Polish", uk: "Ukrainian", id: "Indonesian", ms: "Malay", th: "Thai", vi: "Vietnamese",
};

const langName = (code: string) => LANG_NAMES[code] ?? code;

function buildPrompt(src: string, tgt: string, tone: ToneId = "default"): string {
  const from = src === "auto" ? "the source language (detect it automatically)" : langName(src);
  const lines = [
    `You are a professional translator. Translate the user's text from ${from} into ${langName(tgt)}.`,
    "Rules:",
    "- Output ONLY the translation. No explanations, no notes, no quotation marks, no preamble.",
    "- Preserve the meaning, tone, register and formatting (line breaks, lists, punctuation).",
    "- Keep names, numbers, URLs and code unchanged.",
    "- Make the translation natural and fluent, as a native speaker would write it.",
    "- If the text is already in the target language, return it unchanged.",
  ];
  const tp = tonePrompt(tone);
  if (tp) lines.push(`- Tone requirement (overrides the source tone): ${tp}`);
  return lines.join("\n");
}

/** پاک‌سازی خروجی مدل: حذف گیومه‌ها، برچسب‌ها و بلوک‌های تفکر */
function clean(out: string): string {
  let s = out
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<thinking>[\s\S]*?<\/thinking>/gi, "")
    // بلوک تفکرِ ناتمام در انتهای پاسخ هم نباید به کاربر برسد
    .replace(/<think(?:ing)?>[\s\S]*$/i, "")
    .trim();
  s = s.replace(/^(translation|ترجمه)\s*[:：]\s*/i, "");
  if (/^```[\s\S]*```$/.test(s)) s = s.replace(/^```[a-z]*\n?/i, "").replace(/```$/, "").trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("«") && s.endsWith("»"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

/* ---------------- فراخوانی سرویس‌ها ---------------- */

/** متن پاسخ مدل: رشتهٔ ساده یا آرایهٔ بخش‌ها (content parts) — هر دو پذیرفته می‌شود */
export function extractText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object") {
          const t = (part as { text?: unknown }).text;
          return typeof t === "string" ? t : "";
        }
        return "";
      })
      .join("");
  }
  return "";
}

/** ترکیب چند AbortSignal؛ در نبود AbortSignal.any (سافاری قدیمی) ترکیب دستی */
export function combineSignals(signals: AbortSignal[]): AbortSignal {
  if (signals.length === 1) return signals[0];
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.any === "function") {
    try {
      return AbortSignal.any(signals);
    } catch {
      /* ترکیب دستی پایین */
    }
  }
  const c = new AbortController();
  for (const s of signals) {
    if (s.aborted) {
      c.abort();
      break;
    }
    s.addEventListener("abort", () => c.abort(), { once: true });
  }
  return c.signal;
}

/** سیگنال مهلت زمانی؛ در نبود AbortSignal.timeout با تایمر ساخته می‌شود */
export function timeoutSignalMs(ms: number): AbortSignal {
  if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    try {
      return AbortSignal.timeout(ms);
    } catch {
      /* مسیر جایگزین پایین */
    }
  }
  const c = new AbortController();
  setTimeout(() => {
    try {
      c.abort(new DOMException("The operation timed out.", "TimeoutError"));
    } catch {
      c.abort();
    }
  }, ms);
  return c.signal;
}

const FETCH_TIMEOUT_MS = 30000;

async function doFetch(
  url: string,
  init: RequestInit,
  signal?: AbortSignal,
  opts?: { stream?: boolean }
): Promise<Response> {
  // فقط GET تکرار می‌شود؛ تکرار خودکار POST ممکن است درخواست رسیده را دوباره بفرستد و هزینهٔ مضاعف بسازد
  const attempts = !init.method || init.method.toUpperCase() === "GET" ? 2 : 1;
  let lastErr: unknown = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    // مهلت ۳۰ ثانیه فقط تا رسیدن هدرهاست؛ در حالت استریم، بعد از هدرها برداشته
    // می‌شود تا پاسخ‌های طولانی وسط راه قطع نشوند (قبلاً کل استریم را می‌کشت)
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      try {
        ctrl.abort(new DOMException("The operation timed out.", "TimeoutError"));
      } catch {
        ctrl.abort();
      }
    }, FETCH_TIMEOUT_MS);
    const parts: AbortSignal[] = [ctrl.signal];
    if (signal) parts.push(signal);
    try {
      const res = await fetch(url, { ...init, signal: combineSignals(parts) });
      if (opts?.stream) clearTimeout(timer);
      return res;
    } catch (e) {
      clearTimeout(timer);
      if (isAbort(e)) throw e;
      lastErr = e;
      if (attempt === 0 && attempts > 1) await new Promise((r) => setTimeout(r, 800));
    }
  }
  throw lastErr instanceof ProviderError ? lastErr : new ProviderError("network");
}

async function readError(res: Response): Promise<string> {
  try {
    const j = await res.json();
    return String(j?.error?.message ?? j?.message ?? res.statusText);
  } catch {
    return res.statusText;
  }
}

/** سرویس‌های سازگار با OpenAI: OpenAI، Groq، OpenRouter، Mistral */
async function chatCompletion(
  p: ProviderInfo,
  key: string,
  model: string,
  system: string,
  user: string,
  signal?: AbortSignal
): Promise<string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${key}`,
  };
  if (p.id === "openrouter") {
    headers["HTTP-Referer"] = typeof location !== "undefined" ? location.origin : "https://github.com";
    headers["X-Title"] = "Text Translator";
  }
  const res = await doFetch(
    p.endpoint!,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 8192,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    },
    signal
  );
  if (!res.ok) {
    const msg = await readError(res);
    const kind = res.status === 400 && /model/i.test(msg) ? "model" : kindFromStatus(res.status);
    throw new ProviderError(kind, msg);
  }
  const data = await res.json().catch(() => null);
  const text = extractText(data?.choices?.[0]?.message?.content);
  if (!text.trim()) throw new ProviderError("generic");
  return text;
}

/** Google Gemini (generateContent) */
async function gemini(
  key: string,
  model: string,
  system: string,
  user: string,
  signal?: AbortSignal
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await doFetch(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 8192 },
      }),
    },
    signal
  );
  if (!res.ok) {
    const msg = await readError(res);
    const kind = res.status === 400 && /api key/i.test(msg) ? "unauthorized" : kindFromStatus(res.status);
    throw new ProviderError(kind, msg);
  }
  const data = await res.json().catch(() => null);
  const parts = data?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts) ? parts.map((x: { text?: string }) => x.text ?? "").join("") : "";
  if (!text.trim()) throw new ProviderError("generic");
  return text;
}

/** ترجمه یک تکه متن با سرویس انتخابی */
export async function providerTranslate(
  settings: ApiSettings,
  text: string,
  src: string,
  tgt: string,
  signal?: AbortSignal
): Promise<string> {
  // یادگیری از خطا: خطای «مدل» علامت می‌زند؛ موفقیت، علامت قبلی را پاک می‌کند
  const p0 = providerById(settings.provider);
  const mdl = activeModel(settings);
  try {
    const out = await providerTranslateImpl(settings, text, src, tgt, signal);
    clearModelBroken(p0.id, mdl);
    return out;
  } catch (e) {
    if (e instanceof ProviderError && e.kind === "model") markModelBroken(p0.id, mdl);
    throw e;
  }
}

async function providerTranslateImpl(
  settings: ApiSettings,
  text: string,
  src: string,
  tgt: string,
  signal?: AbortSignal
): Promise<string> {
  const p = providerById(settings.provider);
  const key = activeKey(settings);
  const model = activeModel(settings);
  if (!key) throw new ProviderError("unauthorized");
  const system = buildPrompt(src, tgt, settings.tone);
  const raw =
    p.id === "gemini"
      ? await gemini(key, model, system, text, signal)
      : await chatCompletion(p, key, model, system, text, signal);
  return clean(raw);
}

/** تست اتصال: یک ترجمه خیلی کوتاه با مدل مشخص؛ زمان پاسخ را برمی‌گرداند */
export async function testProvider(
  settings: ApiSettings,
  signal?: AbortSignal,
  model?: string
): Promise<number> {
  const s: ApiSettings = model
    ? { ...settings, models: { ...settings.models, [settings.provider]: model } }
    : settings;
  const t0 = performance.now();
  await providerTranslate(s, "Hello", "en", "fa", signal);
  return Math.round(performance.now() - t0);
}

/* ---------------- چت با هوش مصنوعی (استریم) ---------------- */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const CHAT_SYSTEM =
  "You are a helpful, friendly assistant. Always reply in the same language the user writes in " +
  "(if they write in Persian/Farsi, reply in fluent Persian). Be clear and concise; use Markdown-free plain text " +
  "unless the user asks for code or lists.";

/** حداکثر پیام‌های قبلی که به مدل فرستاده می‌شود (کنترل هزینه و سرعت) */
const CHAT_HISTORY_LIMIT = 20;

/** خواندن استریم SSE و استخراج تکه‌های متن */
async function readSse(
  res: Response,
  extract: (json: unknown) => string,
  onToken: (t: string) => void
): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) throw new ProviderError("generic");
  const dec = new TextDecoder();
  let buf = "";
  let full = "";
  // رویدادها با خط خالی جدا می‌شوند و data: چندخطیِ یک رویداد به هم چسبانده می‌شود
  const handleEvent = (rawEvent: string) => {
    const dataLines = rawEvent
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim());
    if (!dataLines.length) return;
    const payload = dataLines.join("\n");
    if (!payload || payload === "[DONE]") return;
    try {
      const piece = extract(JSON.parse(payload));
      if (piece) {
        full += piece;
        onToken(piece);
      }
    } catch {
      /* تکه ناقص JSON — رد می‌شود */
    }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const events = buf.split(/\r?\n\r?\n/);
    buf = events.pop() ?? "";
    for (const ev of events) handleEvent(ev);
  }
  buf += dec.decode();
  // آخرین رویداد اگر بدون خط خالیِ پایانی مانده باشد هم پردازش می‌شود
  if (buf.trim()) handleEvent(buf);
  return full;
}

/**
 * ارسال گفتگو به سرویس انتخابی و دریافت پاسخ به‌صورت زنده.
 * onToken با هر تکه متن صدا زده می‌شود؛ متن کامل برگردانده می‌شود.
 */
export async function providerChat(
  settings: ApiSettings,
  history: ChatMessage[],
  onToken: (t: string) => void,
  signal?: AbortSignal,
  onMeta?: (info: { truncated: boolean }) => void
): Promise<string> {
  // یادگیری از خطا: مثل providerTranslate
  const p0 = providerById(settings.provider);
  const mdl = activeModel(settings);
  try {
    const out = await providerChatImpl(settings, history, onToken, signal, onMeta);
    clearModelBroken(p0.id, mdl);
    return out;
  } catch (e) {
    if (e instanceof ProviderError && e.kind === "model") markModelBroken(p0.id, mdl);
    throw e;
  }
}

async function providerChatImpl(
  settings: ApiSettings,
  history: ChatMessage[],
  onToken: (t: string) => void,
  signal?: AbortSignal,
  onMeta?: (info: { truncated: boolean }) => void
): Promise<string> {
  const p = providerById(settings.provider);
  const key = activeKey(settings);
  const model = activeModel(settings);
  if (!key) throw new ProviderError("unauthorized");
  const sliced = history.slice(-CHAT_HISTORY_LIMIT);
  // گفتگو باید با پیام کاربر شروع شود؛ پیام دستیار در ابتدای برش حذف می‌شود (جمنای آن را رد می‌کند)
  while (sliced.length > 0 && sliced[0].role !== "user") sliced.shift();
  // پیام‌های هم‌نقشِ پشت‌سرهم ادغام می‌شوند؛ جمنای نقش‌های غیرمتناوب را رد می‌کند
  const msgs: ChatMessage[] = [];
  for (const m of sliced) {
    const last = msgs[msgs.length - 1];
    if (last && last.role === m.role) last.content += "\n" + m.content;
    else msgs.push({ ...m });
  }

  if (p.id === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
    const res = await doFetch(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: CHAT_SYSTEM }] },
          contents: msgs.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
        }),
      },
      signal,
      { stream: true }
    );
    if (!res.ok) {
      const msg = await readError(res);
      const kind = res.status === 400 && /api key/i.test(msg) ? "unauthorized" : kindFromStatus(res.status);
      throw new ProviderError(kind, msg);
    }
    let geminiFinish = "";
    const full = await readSse(
      res,
      (j) => {
        const cand = (
          j as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[] }
        )?.candidates?.[0];
        if (cand?.finishReason) geminiFinish = cand.finishReason;
        const parts = cand?.content?.parts;
        // بخش‌های «تفکر» مدل نمایش داده نمی‌شوند
        return Array.isArray(parts) ? parts.filter((x) => !x.thought).map((x) => x.text ?? "").join("") : "";
      },
      onToken
    );
    if (!full.trim()) throw new ProviderError("generic");
    // سقف توکن یا فیلتر ایمنی = پاسخ ناتمام؛ به کاربر اعلام می‌شود
    onMeta?.({ truncated: geminiFinish === "MAX_TOKENS" || geminiFinish === "SAFETY" });
    return full;
  }

  // سرویس‌های سازگار با OpenAI
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${key}`,
  };
  if (p.id === "openrouter") {
    headers["HTTP-Referer"] = typeof location !== "undefined" ? location.origin : "https://github.com";
    headers["X-Title"] = "Text Translator";
  }
  const res = await doFetch(
    p.endpoint!,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 4096,
        stream: true,
        messages: [{ role: "system", content: CHAT_SYSTEM }, ...msgs],
      }),
    },
    signal,
    { stream: true }
  );
  if (!res.ok) {
    const msg = await readError(res);
    const kind = res.status === 400 && /model/i.test(msg) ? "model" : kindFromStatus(res.status);
    throw new ProviderError(kind, msg);
  }

  const ctype = res.headers.get("content-type") ?? "";
  if (!ctype.includes("text/event-stream")) {
    // سرویس استریم نداد؛ پاسخ یک‌جا
    const data = await res.json().catch(() => null);
    const rawText = extractText(data?.choices?.[0]?.message?.content);
    if (!rawText.trim()) throw new ProviderError("generic");
    const text = clean(rawText);
    if (!text) throw new ProviderError("generic");
    onMeta?.({ truncated: data?.choices?.[0]?.finish_reason === "length" });
    onToken(text);
    return text;
  }

  // بلوک‌های <think> مدل‌های استدلالی نه زنده نشان داده می‌شوند نه ذخیره
  let shown = "";
  let finishReason = "";
  const thinkFilter = createThinkFilter((t) => {
    shown += t;
    onToken(t);
  });
  await readSse(
    res,
    (j) => {
      const ch = (j as { choices?: { delta?: { content?: unknown }; finish_reason?: string | null }[] })
        ?.choices?.[0];
      if (ch?.finish_reason) finishReason = ch.finish_reason;
      return extractText(ch?.delta?.content);
    },
    thinkFilter.push
  );
  thinkFilter.flush();
  if (!shown.trim()) throw new ProviderError("generic");
  // finish_reason=length یعنی پاسخ به‌خاطر سقف توکن بریده شده؛ ناتمام علامت می‌خورد
  onMeta?.({ truncated: finishReason === "length" });
  return shown.trim();
}

/**
 * فیلتر زندهٔ بلوک‌های <think>: تکه‌های داخل بلوک تفکر رد می‌شوند و
 * برچسبی که بین دو تکه نصف شده باشد هم درست تشخیص داده می‌شود.
 */
function createThinkFilter(out: (t: string) => void) {
  const OPENS = ["<thinking>", "<think>"];
  let buf = "";
  let closeTag = "";

  const drain = (final: boolean) => {
    for (;;) {
      const lc = buf.toLowerCase();
      if (closeTag) {
        const end = lc.indexOf(closeTag);
        if (end === -1) {
          // فقط دمِ احتمالیِ برچسب پایانی نگه داشته می‌شود
          buf = final ? "" : buf.slice(-(closeTag.length - 1));
          return;
        }
        buf = buf.slice(end + closeTag.length);
        closeTag = "";
      } else {
        // هر دو شکل برچسب (<think> و <thinking>) و هر بزرگی/کوچکی حروف پشتیبانی می‌شود
        let start = -1;
        let openTag = "";
        for (const tag of OPENS) {
          const i = lc.indexOf(tag);
          if (i !== -1 && (start === -1 || i < start)) {
            start = i;
            openTag = tag;
          }
        }
        if (start === -1) {
          if (final) {
            if (buf) out(buf);
            buf = "";
          } else {
            // انتهای بافر ممکن است ابتدای نصفهٔ برچسب باشد؛ همان تکه نگه داشته می‌شود
            let hold = 0;
            for (const tag of OPENS) {
              for (let k = Math.min(tag.length - 1, buf.length); k > 0; k--) {
                if (lc.endsWith(tag.slice(0, k))) {
                  hold = Math.max(hold, k);
                  break;
                }
              }
            }
            if (buf.length > hold) out(buf.slice(0, buf.length - hold));
            buf = buf.slice(buf.length - hold);
          }
          return;
        }
        if (start > 0) out(buf.slice(0, start));
        buf = buf.slice(start + openTag.length);
        closeTag = openTag === "<thinking>" ? "</thinking>" : "</think>";
      }
    }
  };

  return {
    push: (tok: string) => {
      buf += tok;
      drain(false);
    },
    flush: () => drain(true),
  };
}

/* ---------------- لیست زنده مدل‌ها ---------------- */

export interface ModelInfo {
  id: string;
  free: boolean;
}

/** الگوهایی که مدل‌های غیرمتنی (تصویر، صدا، embedding و…) را حذف می‌کنند */
const EXCLUDE = /embed|embedding|whisper|tts|audio|dall-e|image|vision-only|moderation|ocr|realtime|transcri|guard|rerank|imagen|veo|aqa|bison|gecko|learnlm|search|computer-use|codestral-mamba/i;

function keepTextModel(id: string, p: ProviderId): boolean {
  if (EXCLUDE.test(id)) return false;
  if (p === "openai") return /^(gpt-|o\d|chatgpt-)/.test(id) && !/instruct|preview-\d{4}/.test(id);
  if (p === "gemini") return /^gemini-/.test(id) && !/-exp-\d{4}|thinking-exp|-8b-exp/.test(id);
  if (p === "xai") return /^grok-/.test(id) && !/-vision|-image/.test(id);
  if (p === "together" || p === "fireworks")
    return !/flux|stable-diffusion|sdxl|playground|-vl-|vision|whisper|embed/i.test(id);
  return true;
}

/** مدل پیشنهادی هر سرویس (ارزان، سریع و مناسب ترجمه) */
export function recommendedModel(p: ProviderId, ids: string[]): string {
  const prefs: Record<ProviderId, RegExp[]> = {
    gemini: [/^gemini-2\.5-flash$/, /^gemini-2\.\d-flash$/, /flash-lite/, /flash/],
    openai: [/^gpt-4o-mini$/, /^gpt-4\.1-mini$/, /mini/, /^gpt-4o$/],
    groq: [/gpt-oss-120b/, /gpt-oss-20b/, /gpt-oss/],
    openrouter: [/llama-3\.3-70b-instruct:free/, /gemini.*flash.*:free/, /:free$/],
    mistral: [/^mistral-small-latest$/, /open-mistral-nemo/, /small/],
    deepseek: [/^deepseek-chat$/, /chat/],
    cerebras: [/^gpt-oss-120b$/, /^qwen-3\.8-27b$/, /gpt-oss/],
    together: [/Muse-Glimmer/i, /-Free$/i, /llama/i],
    xai: [/^grok-4\.3$/, /^grok-4\.7$/, /grok/],
    fireworks: [/llama-v3p3-70b-instruct/, /llama-v3p1-8b-instruct/, /llama/],
    sambanova: [/Meta-Llama-3\.3-70B-Instruct/, /Llama-3\.1-8B/, /Llama/],
  };
  for (const re of prefs[p]) {
    const hit = ids.find((id) => re.test(id));
    if (hit) return hit;
  }
  return ids[0] ?? providerById(p).models[0];
}

/** دریافت لیست مدل‌ها مستقیم از سرویس (بعد از تأیید کلید) */
export async function fetchModels(settings: ApiSettings, signal?: AbortSignal): Promise<ModelInfo[]> {
  const p = providerById(settings.provider);
  const key = activeKey(settings);
  if (!key) throw new ProviderError("unauthorized");

  let ids: string[] = [];
  let freeSet = new Set<string>();

  if (p.id === "gemini") {
    const res = await doFetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}&pageSize=200`,
      { method: "GET" },
      signal
    );
    if (!res.ok) throw new ProviderError(kindFromStatus(res.status), await readError(res));
    const data = await res.json().catch(() => null);
    const list: { name?: string; supportedGenerationMethods?: string[] }[] = Array.isArray(data?.models) ? data.models : [];
    ids = list
      .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
      .map((m) => String(m.name ?? "").replace(/^models\//, ""))
      .filter(Boolean);
  } else {
    const base = p.endpoint!.replace(/\/chat\/completions$/, "/models");
    const headers: Record<string, string> = { Authorization: `Bearer ${key}` };
    if (p.id === "openrouter") {
      headers["HTTP-Referer"] = typeof location !== "undefined" ? location.origin : "https://github.com";
      headers["X-Title"] = "Text Translator";
    }
    const res = await doFetch(base, { method: "GET", headers }, signal);
    if (!res.ok) throw new ProviderError(kindFromStatus(res.status), await readError(res));
    const data = await res.json().catch(() => null);
    const list: {
      id?: string;
      type?: string;
      pricing?: { prompt?: string; completion?: string };
      architecture?: { output_modalities?: string[]; modality?: string };
    }[] = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    ids = list
      .filter((m) => {
        // Together نوع مدل را می‌دهد؛ فقط مدل‌های چت
        if (p.id === "together") return !m.type || m.type === "chat";
        if (p.id !== "openrouter") return true;
        // فقط مدل‌هایی که خروجی متنی دارند
        const out = m.architecture?.output_modalities;
        if (Array.isArray(out)) return out.includes("text");
        const mod = m.architecture?.modality;
        return !mod || /->text/.test(mod);
      })
      .map((m) => String(m.id ?? ""))
      .filter(Boolean);
    if (p.id === "openrouter") {
      freeSet = new Set(
        list
          .filter((m) => /:free$/.test(String(m.id)) || (m.pricing && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0))
          .map((m) => String(m.id))
      );
    }
  }

  const uniq = Array.from(new Set(ids)).filter((id) => keepTextModel(id, p.id));
  if (!uniq.length) throw new ProviderError("generic");

  const isFree = (id: string) => (p.id === "openrouter" ? freeSet.has(id) : p.free);
  const rec = recommendedModel(p.id, uniq);
  uniq.sort((a, b) => {
    if (a === rec) return -1;
    if (b === rec) return 1;
    const fa = isFree(a) ? 0 : 1;
    const fb = isFree(b) ? 0 : 1;
    if (fa !== fb) return fa - fb;
    return a.localeCompare(b);
  });
  return uniq.map((id) => ({ id, free: isFree(id) }));
}
