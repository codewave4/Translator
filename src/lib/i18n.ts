/* ============================================================
   دوزبانه‌سازی رابط کاربری (فارسی / English)
   هر کلید یک متن فارسی و یک متن انگلیسی دارد.
   برای تغییر یا اصلاح متن‌ها فقط همین فایل را ویرایش کن.
   ============================================================ */
import { createContext, useContext } from "react";
import { langByCode, toFa } from "./translator";

export type UiLang = "fa" | "en" | "zh" | "ru";
export const UI_LANG_KEY = "salam-tr-lang";

export const dict = {
  /* ---------- عمومی ---------- */
  doc_title: { fa: "مترجم متن | ترجمه فارسی به انگلیسی و بالعکس", en: "Text Translator | Persian ↔ English & 20+ languages" , zh: "文本翻译 | 波斯语 ↔ 英语及 20 多种语言", ru: "Переводчик текста | персидский ↔ английский и ещё 20+ языков" },
  brand: { fa: "مترجم متن", en: "Text Translator" , zh: "文本翻译", ru: "Переводчик текста" },
  tagline: { fa: "رایگان • بدون ثبت‌نام • متن‌باز", en: "Free • No sign-up • Open source" , zh: "免费 • 无需注册 • 开源", ru: "Бесплатно • Без регистрации • Открытый код" },
  save: { fa: "ذخیره", en: "Save" , zh: "保存", ru: "Сохранить" },
  delete: { fa: "حذف", en: "Delete" , zh: "删除", ru: "Удалить" },
  lang_switch: { fa: "Switch to English", en: "تغییر به فارسی" , zh: "切换到中文", ru: "Переключить на русский" },
  lang_switch_label: { fa: "EN", en: "فارسی" , zh: "中文", ru: "Русский" },

  /* ---------- هدر ---------- */
  nav_translator: { fa: "مترجم", en: "Translator" , zh: "翻译", ru: "Переводчик" },
  nav_history: { fa: "تاریخچه", en: "History" , zh: "历史", ru: "История" },
  off_title: { fa: "ترجمهٔ آفلاین", en: "Offline translation" , zh: "离线翻译", ru: "Офлайн-перевод" },
  off_note: { fa: "بستهٔ هر زبان را یک‌بار دانلود کنید تا ترجمهٔ آفلاین آن زبان فعال شود.", en: "Download a language pack once to translate that language offline." , zh: "下载语言包一次，即可离线翻译该语言。", ru: "Скачайте языковой пакет один раз для офлайн-перевода." },
  off_size: { fa: "حدود ۳۰ مگابایت", en: "About 30 MB" , zh: "约 30 MB", ru: "Около 30 МБ" },
  off_download: { fa: "دانلود", en: "Download" , zh: "下载", ru: "Скачать" },
  off_downloaded: { fa: "دانلود شده", en: "Downloaded" , zh: "已下载", ru: "Скачано" },
  off_downloading: { fa: "در حال دانلود…", en: "Downloading…" , zh: "下载中…", ru: "Загрузка…" },
  off_err: { fa: "انجام نشد؛ اینترنت را بررسی کنید و دوباره تلاش کنید.", en: "It failed. Check your connection and try again." , zh: "失败，请检查网络后重试。", ru: "Не удалось. Проверьте интернет и повторите." },
  github_btn: { fa: "سورس در گیت‌هاب", en: "Source on GitHub" , zh: "GitHub 源码", ru: "Код на GitHub" },
  theme_light: { fa: "حالت روشن", en: "Light mode" , zh: "浅色模式", ru: "Светлая тема" },
  theme_dark: { fa: "حالت تیره", en: "Dark mode" , zh: "深色模式", ru: "Тёмная тема" },

  /* ---------- هیرو ---------- */
  hero_badge: { fa: "{n} زبان • ترجمه خودکار • ورودی صوتی", en: "{n} languages • Auto-translate • Voice input" , zh: "{n} 种语言 • 自动翻译 • 语音输入", ru: "{n} языков • Автоперевод • Голосовой ввод" },
  hero_title_before: { fa: "هر متنی را در یک چشم‌به‌هم‌زدن", en: "Translate any text" , zh: "眨眼之间", ru: "Переводите любой текст" },
  hero_title_accent: { fa: "ترجمه", en: "in a blink" , zh: "翻译", ru: "в мгновение ока" },
  hero_title_after: { fa: "کن", en: "" , zh: "任何文本", ru: "" },
  hero_desc: {
    fa: "فارسی به انگلیسی و بالعکس، به‌علاوه {n} زبان دیگر — رایگان، بدون ثبت‌نام، با تاریخچه و تلفظ صوتی.",
    en: "Persian ↔ English plus {n} other languages — free, no sign-up, with history and text-to-speech.",
    zh: "波斯语 ↔ 英语，外加 {n} 种语言——免费、无需注册，带历史记录和语音朗读。", ru: "Персидский ↔ английский и ещё {n} языков — бесплатно, без регистрации, с историей и озвучкой." },
  hero_cta_start: { fa: "شروع ترجمه", en: "Start translating" , zh: "开始翻译", ru: "Начать перевод" },

  /* ---------- مترجم ---------- */
  try_it: { fa: "امتحان کن:", en: "Try:" , zh: "试试：", ru: "Попробуйте:" },
  engine_title: { fa: "موتور ترجمه", en: "Translation engine" , zh: "翻译引擎", ru: "Движок перевода" },
  swap_langs: { fa: "جابه‌جایی زبان‌ها", en: "Swap languages" , zh: "交换语言", ru: "Поменять языки" },
  source_label: { fa: "متن مبدأ", en: "Source text" , zh: "原文", ru: "Исходный текст" },
  detected: { fa: "تشخیص: {lang}", en: "Detected: {lang}" , zh: "检测到：{lang}", ru: "Определён: {lang}" },
  input_placeholder: { fa: "متنت را اینجا بنویس، بچسبان یا با میکروفون بخوان...", en: "Type, paste, or dictate your text here..." , zh: "在此输入、粘贴或用麦克风朗读文本……", ru: "Введите, вставьте или надиктуйте текст…" },
  counter: { fa: "{chars} / {max} حرف • {words} کلمه", en: "{chars} / {max} chars • {words} words" , zh: "{chars} / {max} 字符 • {words} 词", ru: "{chars} / {max} символов • {words} слов" },
  btn_mic: { fa: "ورودی صوتی", en: "Voice input" , zh: "语音输入", ru: "Голосовой ввод" },
  btn_paste: { fa: "چسباندن از کلیپ‌بورد", en: "Paste from clipboard" , zh: "从剪贴板粘贴", ru: "Вставить из буфера" },
  btn_speak_src: { fa: "خواندن متن مبدأ", en: "Read source aloud" , zh: "朗读原文", ru: "Прочитать оригинал" },
  btn_clear: { fa: "پاک کردن", en: "Clear" , zh: "清除", ru: "Очистить" },
  target_label: { fa: "ترجمه ({lang})", en: "Translation ({lang})" , zh: "译文（{lang}）", ru: "Перевод ({lang})" },
  via_engine: { fa: "با {engine}", en: "via {engine}" , zh: "由 {engine} 翻译", ru: "через {engine}" },
  btn_speak_tgt: { fa: "خواندن ترجمه", en: "Read translation aloud" , zh: "朗读译文", ru: "Прочитать перевод" },
  voice_settings: { fa: "تنظیمات صدا", en: "Voice settings" , zh: "语音设置", ru: "Настройки голоса" },
  voice_close: { fa: "بستن", en: "Close" , zh: "关闭", ru: "Закрыть" },
  voice_voice: { fa: "صدا", en: "Voice" , zh: "声音", ru: "Голос" },
  voice_auto: { fa: "خودکار (بهترین صدای دستگاه)", en: "Automatic (best device voice)" , zh: "自动（设备最佳声音）", ru: "Автоматически (лучший голос устройства)" },
  voice_loading: { fa: "در حال بارگذاری صداها...", en: "Loading voices..." , zh: "正在加载声音……", ru: "Загрузка голосов…" },
  voice_none: { fa: "برای این زبان صدایی روی دستگاه پیدا نشد", en: "No voice for this language on this device" , zh: "此设备上没有该语言的声音", ru: "На этом устройстве нет голоса для этого языка" },
  voice_speed: { fa: "سرعت پخش", en: "Playback speed" , zh: "播放速度", ru: "Скорость воспроизведения" },
  speed_slow: { fa: "آهسته", en: "Slow" , zh: "慢速", ru: "Медленно" },
  speed_normal: { fa: "معمولی", en: "Normal" , zh: "正常", ru: "Обычно" },
  speed_fast: { fa: "تند", en: "Fast" , zh: "快速", ru: "Быстро" },
  speed_vfast: { fa: "خیلی تند", en: "Very fast" , zh: "很快", ru: "Очень быстро" },
  voice_test: { fa: "پخش آزمایشی", en: "Test voice" , zh: "试听", ru: "Прослушать" },
  btn_copy_tr: { fa: "کپی ترجمه", en: "Copy translation" , zh: "复制译文", ru: "Копировать перевод" },
  out_size: { fa: "اندازه متن ترجمه", en: "Translation text size" , zh: "译文字体大小", ru: "Размер текста перевода" },
  btn_share: { fa: "اشتراک‌گذاری ترجمه", en: "Share translation" , zh: "分享译文", ru: "Поделиться переводом" },
  output_placeholder: { fa: "ترجمه اینجا نمایش داده می‌شود...", en: "Translation will appear here..." , zh: "译文将显示在这里……", ru: "Перевод появится здесь…" },
  long_progress: { fa: "متن طولانی است؛ در حال ترجمه بخش {done} از {total}...", en: "Long text — translating part {done} of {total}..." , zh: "文本较长——正在翻译第 {done} / {total} 部分……", ru: "Длинный текст — переводится часть {done} из {total}…" },
  alternatives_title: { fa: "ترجمه‌های جایگزین (برای کپی بزن روشون):", en: "Alternative translations (tap to copy):" , zh: "其他译法（点按复制）：", ru: "Альтернативные переводы (нажмите, чтобы скопировать):" },
  auto_translate: { fa: "ترجمه خودکار", en: "Auto-translate" , zh: "自动翻译", ru: "Автоперевод" },
  quota_btn: { fa: "افزایش سهمیه MyMemory", en: "Increase MyMemory quota" , zh: "提高 MyMemory 配额", ru: "Увеличить квоту MyMemory" },
  translating: { fa: "در حال ترجمه...", en: "Translating..." , zh: "正在翻译……", ru: "Перевод…" },
  translate_btn: { fa: "ترجمه کن", en: "Translate" , zh: "翻译", ru: "Перевести" },
  email_hint: {
    fa: "سهمیه رایگان روزانه محدود است. با ثبت ایمیل (فقط در مرورگر تو ذخیره می‌شود)، سهمیه‌ات چند برابر می‌شود:",
    en: "The free daily quota is limited. Add your email (stored only in your browser) to multiply it:",
    zh: "免费每日配额有限。填写邮箱（仅保存在你的浏览器中）可将配额提高数倍：", ru: "Бесплатная дневная квота ограничена. Укажите email (хранится только в вашем браузере), и квота вырастет в несколько раз:" },
  stat_today: { fa: "ترجمه امروز", en: "Translated today" , zh: "今日翻译", ru: "Переведено сегодня" },
  stat_total: { fa: "کل ترجمه‌ها", en: "Total translations" , zh: "翻译总数", ru: "Всего переводов" },
  stat_chars: { fa: "حروف ترجمه‌شده", en: "Characters translated" , zh: "已译字符", ru: "Переведено символов" },
  stat_langs: { fa: "زبان پشتیبانی‌شده", en: "Supported languages" , zh: "支持的语言", ru: "Поддерживаемых языков" },

  /* ---------- دیکشنری و مقایسهٔ موتورها ---------- */
  dict_title: { fa: "دیکشنری", en: "Dictionary" , zh: "词典", ru: "Словарь" },
  dict_sub: { fa: "معنی‌های واژه، مثال و مترادف", en: "Meanings, examples and synonyms" , zh: "词义、例句和同义词", ru: "Значения, примеры и синонимы" },
  dict_examples: { fa: "مثال‌ها", en: "Examples" , zh: "例句", ru: "Примеры" },
  dict_synonyms: { fa: "مترادف‌ها", en: "Synonyms" , zh: "同义词", ru: "Синонимы" },
  dict_most_common: { fa: "پرتکرارترین", en: "Most common" , zh: "最常用", ru: "Самое частое" },
  dict_common: { fa: "پرتکرار", en: "Common" , zh: "常用", ru: "Частое" },
  cmp_title: { fa: "مقایسهٔ موتورها", en: "Compare engines" , zh: "引擎对比", ru: "Сравнение движков" },
  cmp_sub: { fa: "هر سه موتور هم‌زمان ترجمه می‌کنن؛ بهترین رو انتخاب کن", en: "All engines translate at once — pick the best" , zh: "所有引擎同时翻译——挑最好的", ru: "Все движки переводят одновременно — выберите лучший" },
  cmp_pick: { fa: "انتخاب این", en: "Use this" , zh: "使用这个", ru: "Выбрать этот" },
  cmp_current: { fa: "در حال نمایش", en: "In use" , zh: "使用中", ru: "Используется" },
  cmp_failed: { fa: "خطا در ترجمه", en: "Translation failed" , zh: "翻译失败", ru: "Ошибка перевода" },
  cmp_need_key: { fa: "کلید تنظیم نشده", en: "No key set" , zh: "未设置密钥", ru: "Ключ не задан" },
  cmp_setup_key: { fa: "تنظیم کلید", en: "Set up key" , zh: "设置密钥", ru: "Настроить ключ" },
  cmp_ai: { fa: "هوش مصنوعی", en: "AI" , zh: "AI", ru: "ИИ" },
  cmp_with_key: { fa: "با کلید تو", en: "with your key" , zh: "用你的密钥", ru: "вашим ключом" },
  cmp_time: { fa: "{t} ثانیه", en: "{t} s" , zh: "{t} 秒", ru: "{t} с" },
  tone_title: { fa: "لحن ترجمه", en: "Translation tone" , zh: "翻译语气", ru: "Тон перевода" },
  tone_via: { fa: "لحن {tone}", en: "{tone} tone" , zh: "{tone}语气", ru: "Тон: {tone}" },

  /* ---------- کلید اختصاصی (مدل‌های هوش مصنوعی) ---------- */
  api_desc_on: { fa: "{provider} • {model}", en: "{provider} • {model}" , zh: "{provider} • {model}", ru: "{provider} • {model}" },
  api_panel_title: { fa: "ترجمه با مدل‌های هوش مصنوعی", en: "Translate with AI models" , zh: "用 AI 模型翻译", ru: "Перевод моделями ИИ" },
  api_panel_desc: {
    fa: "اگر کلید API یکی از این سرویس‌ها را داری، واردش کن تا با مدل انتخابی‌ات ترجمه شود. ترجمه‌های هوش مصنوعی معمولاً روان‌تر و طبیعی‌ترند.",
    en: "If you have an API key for one of these services, enter it to translate with the model of your choice. AI translations are usually more natural and fluent.",
    zh: "如果你有这些服务之一的 API 密钥，填入后即可用所选模型翻译。AI 翻译通常更自然流畅。", ru: "Если у вас есть API-ключ одного из этих сервисов, введите его, чтобы переводить выбранной моделью. Переводы ИИ обычно естественнее и плавнее." },
  api_privacy: {
    fa: "کلید فقط در مرورگر خودت ذخیره می‌شود و درخواست‌ها مستقیم از مرورگر تو به همان سرویس می‌روند؛ هیچ سرور واسطه‌ای وجود ندارد.",
    en: "Your key is stored only in your browser and requests go straight from your browser to that service — there is no middle server.",
    zh: "密钥仅保存在你的浏览器中，请求从你的浏览器直接发往该服务——没有任何中间服务器。", ru: "Ключ хранится только в вашем браузере, а запросы идут из браузера напрямую в этот сервис — посредников нет." },
  api_provider: { fa: "سرویس", en: "Provider" , zh: "服务", ru: "Сервис" },
  api_key_label: { fa: "کلید API", en: "API key" , zh: "API 密钥", ru: "API-ключ" },
  api_key_placeholder: { fa: "کلیدت را اینجا بچسبان…", en: "Paste your key here…" , zh: "在此粘贴密钥……", ru: "Вставьте ключ сюда…" },
  api_get_key: { fa: "کلید از کجا بگیرم؟", en: "Get a key" , zh: "去获取密钥", ru: "Получить ключ" },
  api_free: { fa: "رایگان", en: "Free" , zh: "免费", ru: "Бесплатно" },
  api_paid: { fa: "پولی", en: "Paid" , zh: "付费", ru: "Платно" },
  api_test: { fa: "تست اتصال", en: "Test connection" , zh: "测试连接", ru: "Проверить соединение" },
  api_testing: { fa: "در حال تست…", en: "Testing…" , zh: "正在测试……", ru: "Проверка…" },
  api_save: { fa: "ذخیره و استفاده", en: "Save & use" , zh: "保存并使用", ru: "Сохранить и использовать" },
  api_clear: { fa: "حذف کلید", en: "Remove key" , zh: "删除密钥", ru: "Удалить ключ" },
  api_show: { fa: "نمایش کلید", en: "Show key" , zh: "显示密钥", ru: "Показать ключ" },
  api_hide: { fa: "مخفی کردن کلید", en: "Hide key" , zh: "隐藏密钥", ru: "Скрыть ключ" },
  api_ready: { fa: "آماده: {provider} • {model}", en: "Ready: {provider} • {model}" , zh: "已就绪：{provider} • {model}", ru: "Готово: {provider} • {model}" },
  api_need_key: { fa: "برای این موتور اول کلید API را وارد کن", en: "Enter an API key to use this engine" , zh: "使用此引擎需先填写 API 密钥", ru: "Введите API-ключ, чтобы использовать этот движок" },
  api_step_key: { fa: "کلید را وارد کن و «تست اتصال» را بزن تا مدل‌های در دسترس نمایش داده شوند.", en: "Enter your key and hit “Test connection” to see the available models." , zh: "填入密钥并点“测试连接”，即可看到可用模型。", ru: "Введите ключ и нажмите «Проверить соединение», чтобы увидеть доступные модели." },
  api_key_verified: { fa: "کلید معتبر است", en: "Key verified" , zh: "密钥有效", ru: "Ключ действителен" },
  api_models_title: { fa: "مدل‌های در دسترس", en: "Available models" , zh: "可用模型", ru: "Доступные модели" },
  api_models_loading: { fa: "در حال دریافت لیست مدل‌ها…", en: "Fetching models…" , zh: "正在获取模型列表……", ru: "Получение списка моделей…" },
  api_models_live: { fa: "{n} مدل مستقیم از {provider} دریافت شد", en: "{n} models fetched live from {provider}" , zh: "已从 {provider} 实时获取 {n} 个模型", ru: "Получено моделей напрямую от {provider}: {n}" },
  api_models_fallback: { fa: "دریافت لیست زنده ممکن نبود؛ لیست پیش‌فرض نمایش داده می‌شود", en: "Couldn't fetch the live list; showing defaults" , zh: "无法获取实时列表，显示默认列表", ru: "Не удалось получить актуальный список; показан список по умолчанию" },
  api_models_search: { fa: "جست‌وجوی مدل…", en: "Search models…" , zh: "搜索模型……", ru: "Поиск моделей…" },
  api_models_none: { fa: "مدلی پیدا نشد", en: "No models found" , zh: "未找到模型", ru: "Модели не найдены" },
  api_recommended: { fa: "پیشنهادی", en: "Recommended" , zh: "推荐", ru: "Рекомендуется" },
  api_show_all: { fa: "نمایش همه ({n})", en: "Show all ({n})" , zh: "显示全部（{n}）", ru: "Показать все ({n})" },
  api_show_less: { fa: "نمایش کمتر", en: "Show less" , zh: "收起", ru: "Свернуть" },
  api_free_only: { fa: "فقط رایگان", en: "Free only" , zh: "仅免费", ru: "Только бесплатные" },
  api_model_broken: { fa: "مشکل‌دار", en: "Not working" , zh: "不可用", ru: "Не работает" },
  api_models_broken_group: { fa: "مدل‌های مشکل‌دار", en: "Problematic models" , zh: "有问题的模型", ru: "Проблемные модели" },
  api_change_key: { fa: "تغییر کلید", en: "Change key" , zh: "更换密钥", ru: "Сменить ключ" },
  api_more_name: { fa: "سرویس‌های بیشتر", en: "More providers" , zh: "更多服务", ru: "Ещё сервисы" },
  api_more_badge: { fa: "خودکار", en: "Auto" , zh: "自动", ru: "Авто" },
  api_more_hint: {
    fa: "کلید هر یک از این سرویس‌ها را بچسبان؛ سرویس خودکار از روی کلید تشخیص داده می‌شود: {list}",
    en: "Paste a key from any of these providers; the service is detected automatically from the key: {list}",
    zh: "粘贴任一服务的密钥，系统会根据密钥自动识别服务：{list}", ru: "Вставьте ключ любого из этих сервисов — сервис определится автоматически по ключу: {list}" },
  api_more_detected: { fa: "تشخیص داده شد: {provider}", en: "Detected: {provider}" , zh: "已识别：{provider}", ru: "Определён: {provider}" },
  api_more_unknown: {
    fa: "سرویس این کلید شناخته نشد. کلیدهای پشتیبانی‌شده: {list}",
    en: "Couldn't recognize this key. Supported keys: {list}",
    zh: "无法识别此密钥。支持的密钥：{list}", ru: "Не удалось распознать этот ключ. Поддерживаемые ключи: {list}" },
  n_api_detected: { fa: "کلید {provider} شناسایی شد", en: "{provider} key detected" , zh: "已识别 {provider} 密钥", ru: "Ключ {provider} распознан" },
  api_vpn_note: {
    fa: "نکته: OpenAI و Gemini از IP ایران در دسترس نیستند و به VPN نیاز دارند؛ Groq، OpenRouter و Mistral معمولاً راحت‌تر جواب می‌دهند.",
    en: "Note: some providers are region-restricted; Groq, OpenRouter and Mistral are usually the most accessible.",
    zh: "注意：某些服务有地区限制；Groq、OpenRouter 和 Mistral 通常最容易访问。", ru: "Примечание: некоторые сервисы ограничены по регионам; Groq, OpenRouter и Mistral обычно доступнее всего." },
  n_api_ok: { fa: "اتصال برقرار شد! ({ms} میلی‌ثانیه)", en: "Connected! ({ms} ms)" , zh: "连接成功！（{ms} 毫秒）", ru: "Соединение установлено! ({ms} мс)" },
  n_api_saved: { fa: "کلید ذخیره شد؛ حالا با {provider} ترجمه می‌شود", en: "Key saved — translating with {provider}" , zh: "密钥已保存——现在用 {provider} 翻译", ru: "Ключ сохранён — теперь перевод через {provider}" },
  n_api_removed: { fa: "کلید حذف شد", en: "Key removed" , zh: "密钥已删除", ru: "Ключ удалён" },
  n_api_empty: { fa: "اول کلید را وارد کن", en: "Enter a key first" , zh: "请先填写密钥", ru: "Сначала введите ключ" },
  n_api_unauthorized: { fa: "کلید API نامعتبر است یا دسترسی ندارد", en: "Invalid API key or no access" , zh: "API 密钥无效或无访问权限", ru: "Недействительный API-ключ или нет доступа" },
  n_api_ratelimit: { fa: "سهمیه یا اعتبار این کلید تمام شده؛ کمی بعد دوباره تلاش کن", en: "Rate limit or credit exhausted for this key; try again later" , zh: "此密钥的配额或额度已用完，稍后再试", ru: "Квота или баланс этого ключа исчерпаны; попробуйте позже" },
  n_api_model: { fa: "این مدل پیدا نشد؛ مدل دیگری انتخاب کن", en: "Model not found; pick another model" , zh: "未找到此模型，请选择其他模型", ru: "Модель не найдена; выберите другую модель" },
  n_api_network: { fa: "به {provider} دسترسی نیست (اینترنت، تحریم یا VPN را بررسی کن)", en: "Can't reach {provider} (check internet, region or VPN)" , zh: "无法连接 {provider}（请检查网络、地区或 VPN）", ru: "Нет доступа к {provider} (проверьте интернет, регион или VPN)" },
  n_api_generic: { fa: "{provider} پاسخ معتبری نداد؛ دوباره تلاش کن", en: "{provider} returned an invalid response; try again" , zh: "{provider} 未返回有效响应，请重试", ru: "{provider} вернул некорректный ответ; попробуйте ещё раз" },
  n_api_balance: { fa: "اعتبار این کلید تمام شده؛ کلید را شارژ کن یا کلید دیگری بگذار", en: "This key is out of credit; top it up or use another key" , zh: "此密钥余额已用完，请充值或更换密钥", ru: "Баланс этого ключа закончился; пополните его или используйте другой ключ" },
  n_fallback_custom: { fa: "{provider} پاسخ نداد؛ با گوگل ترجمه می‌شود", en: "{provider} didn't respond; falling back to Google" , zh: "{provider} 未响应，改用 Google 翻译", ru: "{provider} не ответил; перевод через Google" },

  /* ---------- چت با هوش مصنوعی ---------- */
  nav_chat: { fa: "چت", en: "Chat" , zh: "聊天", ru: "Чат" },
  chat_title: { fa: "چت با هوش مصنوعی", en: "Chat with AI" , zh: "AI 聊天", ru: "Чат с ИИ" },
  chat_subtitle: { fa: "با کلید اختصاصی خودت، مستقیم از مرورگر", en: "With your own API key, straight from your browser" , zh: "用你自己的 API 密钥，直接从浏览器", ru: "С вашим собственным API-ключом, прямо из браузера" },
  chat_no_key_title: { fa: "برای چت، اول کلید API لازم است", en: "Add an API key to start chatting" , zh: "聊天前需先添加 API 密钥", ru: "Для чата сначала нужен API-ключ" },
  chat_no_key_desc: {
    fa: "چت از همان کلید و مدلی استفاده می‌کند که در بخش «کلید اختصاصی» مترجم ذخیره کرده‌ای. یک کلید رایگان (مثلاً Groq یا Gemini) بگیر و آن‌جا وارد کن.",
    en: "Chat uses the same key and model you saved under “Your API key” in the translator. Grab a free key (e.g. Groq or Gemini) and enter it there.",
    zh: "聊天使用你在翻译器“你的 API 密钥”中保存的同一密钥和模型。获取一个免费密钥（如 Groq 或 Gemini）并在那里填入。", ru: "Чат использует тот же ключ и модель, что вы сохранили в разделе «Ваш API-ключ» переводчика. Получите бесплатный ключ (например, Groq или Gemini) и введите его там." },
  chat_setup_btn: { fa: "تنظیم کلید در مترجم", en: "Set up key in translator" , zh: "在翻译器中设置密钥", ru: "Настроить ключ в переводчике" },
  chat_empty_title: { fa: "سلام! چطور می‌تونم کمکت کنم؟", en: "Hi! How can I help you today?" , zh: "你好！今天有什么可以帮你？", ru: "Привет! Чем могу помочь?" },
  chat_empty_desc: { fa: "هر سؤالی داری بپرس؛ فارسی یا انگلیسی. مکالمه فقط در مرورگر خودت ذخیره می‌شود.", en: "Ask anything, in any language. The conversation is stored only in your browser." , zh: "随便问，任何语言都可以。对话仅保存在你的浏览器中。", ru: "Спрашивайте что угодно, на любом языке. Разговор хранится только в вашем браузере." },
  chat_placeholder: { fa: "پیامت را بنویس… (Ctrl+Enter = ارسال، Enter = خط جدید)", en: "Type a message… (Ctrl+Enter = send, Enter = new line)" , zh: "输入消息……（Ctrl+Enter 发送，Enter 换行）", ru: "Введите сообщение… (Ctrl+Enter — отправить, Enter — новая строка)" },
  chat_send: { fa: "ارسال", en: "Send" , zh: "发送", ru: "Отправить" },
  chat_stop: { fa: "توقف", en: "Stop" , zh: "停止", ru: "Стоп" },
  chat_thinking: { fa: "در حال فکر کردن…", en: "Thinking…" , zh: "思考中……", ru: "Думаю…" },
  chat_clear: { fa: "پاک کردن گفتگو", en: "Clear chat" , zh: "清除对话", ru: "Очистить разговор" },
  chat_clear_confirm: { fa: "مطمئنی؟ پاک کن!", en: "Sure? Clear!" , zh: "确定？清除！", ru: "Уверены? Очистить!" },
  chat_copy_msg: { fa: "کپی پیام", en: "Copy message" , zh: "复制消息", ru: "Копировать сообщение" },
  chat_regenerate: { fa: "پاسخ دوباره", en: "Regenerate" , zh: "重新生成", ru: "Сгенерировать заново" },
  chat_you: { fa: "تو", en: "You" , zh: "你", ru: "Вы" },
  chat_stopped: { fa: "(متوقف شد)", en: "(stopped)" , zh: "（已停止）", ru: "(остановлено)" },
  chat_model_badge: { fa: "{provider} • {model}", en: "{provider} • {model}" , zh: "{provider} • {model}", ru: "{provider} • {model}" },
  chat_change_model: { fa: "تغییر مدل", en: "Change model" , zh: "更换模型", ru: "Сменить модель" },
  chat_model_live: { fa: "فهرست زنده", en: "Live list" , zh: "实时列表", ru: "Актуальный список" },
  chat_model_builtin: { fa: "فهرست داخلی", en: "Built-in list" , zh: "内置列表", ru: "Встроенный список" },
  chat_model_broken_warn: {
    fa: "مدل {model} قبلاً خطای مدل داده و احتمالاً در دسترس نیست.",
    en: "The {model} model has returned a model error before and may be unavailable.",
    zh: "{model} 模型此前返回过模型错误，可能已不可用。", ru: "Модель {model} ранее возвращала ошибку модели и может быть недоступна." },
  chat_model_switch_rec: { fa: "تعویض با مدل پیشنهادی", en: "Switch to recommended" , zh: "切换到推荐模型", ru: "Переключить на рекомендуемую" },
  chat_suggest_1: { fa: "یک ایمیل رسمی برای درخواست مرخصی بنویس", en: "Write a formal email requesting time off" , zh: "写一封正式的请假邮件", ru: "Напишите официальное письмо с просьбой об отпуске" },
  chat_suggest_2: { fa: "تفاوت «را» و «رو» در فارسی چیست؟", en: "Explain the difference between “affect” and “effect”" , zh: "“affect”和“effect”有什么区别？", ru: "В чём разница между «affect» и «effect»?" },
  chat_suggest_3: { fa: "۵ ایده برای یادگیری سریع‌تر زبان انگلیسی", en: "5 tips to learn a new language faster" , zh: "5 个更快学习新语言的技巧", ru: "5 советов, как быстрее выучить новый язык" },
  n_chat_cleared: { fa: "گفتگو پاک شد", en: "Chat cleared" , zh: "对话已清除", ru: "Разговор очищен" },
  n_chat_error: { fa: "پاسخی دریافت نشد؛ دوباره تلاش کن", en: "No response received; please try again" , zh: "未收到回复，请重试", ru: "Ответ не получен; попробуйте ещё раз" },

  /* ---------- خروجی PDF ---------- */
  btn_pdf: { fa: "دانلود ترجمه به‌صورت PDF", en: "Download translation as PDF" , zh: "将译文下载为 PDF", ru: "Скачать перевод как PDF" },
  dl_title: { fa: "دانلود ترجمه", en: "Download translation", zh: "下载译文", ru: "Скачать перевод" },
  dl_pdf: { fa: "دانلود PDF", en: "Download PDF", zh: "下载 PDF", ru: "Скачать PDF" },
  dl_pdf_sub: { fa: "کارت تصویری ترجمه", en: "Translation image card", zh: "译文图片卡片", ru: "Карточка перевода с изображением" },
  dl_txt: { fa: "دانلود TXT", en: "Download TXT", zh: "下载 TXT", ru: "Скачать TXT" },
  dl_txt_sub: { fa: "فایل متنی ساده", en: "Plain text file", zh: "纯文本文件", ru: "Обычный текстовый файл" },
  pdf_subtitle: { fa: "ترجمه سریع و دقیق", en: "Fast & accurate translation" , zh: "快速准确的翻译", ru: "Быстрый и точный перевод" },
  pdf_translation: { fa: "ترجمه", en: "Translation" , zh: "译文", ru: "Перевод" },
  pdf_source_lang: { fa: "زبان مبدأ", en: "Source language" , zh: "源语言", ru: "Исходный язык" },
  pdf_target_lang: { fa: "زبان مقصد", en: "Target language" , zh: "目标语言", ru: "Целевой язык" },
  pdf_datetime: { fa: "تاریخ و زمان", en: "Date & time" , zh: "日期和时间", ru: "Дата и время" },
  pdf_continued: { fa: "ادامه", en: "continued" , zh: "续", ru: "продолжение" },
  pdf_page: { fa: "صفحه {a} از {b}", en: "Page {a} of {b}" , zh: "第 {a} 页，共 {b} 页", ru: "Страница {a} из {b}" },
  n_pdf_done: { fa: "فایل PDF ترجمه دانلود شد", en: "Translation PDF downloaded" , zh: "译文 PDF 已下载", ru: "PDF перевода скачан" },
  n_pdf_err: { fa: "ساخت PDF ناموفق بود؛ دوباره تلاش کن", en: "Couldn't create the PDF; please try again" , zh: "无法创建 PDF，请重试", ru: "Не удалось создать PDF; попробуйте ещё раз" },
  n_pdf_stale: { fa: "متن عوض شده است؛ اول دوباره ترجمه کن، بعد PDF بگیر", en: "The text has changed; translate again before exporting the PDF" , zh: "文本已更改，请先重新翻译再导出 PDF", ru: "Текст изменился; сначала переведите заново, затем экспортируйте PDF" },

  /* ---------- اعلان‌ها ---------- */
  n_target_changed: { fa: "زبان مقصد خودکار به «{lang}» تغییر کرد", en: "Target language switched to “{lang}”" , zh: "目标语言已自动切换为“{lang}”", ru: "Целевой язык автоматически изменён на «{lang}»" },
  n_fallback: { fa: "{engine} پاسخ نداد؛ با MyMemory ترجمه می‌شود", en: "{engine} didn't respond; falling back to MyMemory" , zh: "{engine} 未响应，改用 MyMemory 翻译", ru: "{engine} не ответил; перевод через MyMemory" },
  n_quota: { fa: "سهمیه روزانه MyMemory تمام شد! ایمیلت را ثبت کن یا موتور را روی «گوگل» بگذار", en: "MyMemory daily quota exhausted! Add your email or switch the engine to Google" , zh: "MyMemory 每日配额已用完！填写邮箱或将引擎切换为 Google", ru: "Дневная квота MyMemory исчерпана! Укажите email или переключите движок на Google" },
  n_blocked: { fa: "گوگل موقتاً دسترسی را محدود کرده؛ موتور را روی «خودکار» یا MyMemory بگذار", en: "Google temporarily limited access; switch to “Auto” or MyMemory" , zh: "Google 暂时限制了访问，请切换到“自动”或 MyMemory", ru: "Google временно ограничил доступ; переключитесь на «Авто» или MyMemory" },
  n_network: { fa: "اتصال اینترنت را بررسی کن یا موتور ترجمه را عوض کن", en: "Check your internet connection or switch the engine" , zh: "请检查网络连接或更换翻译引擎", ru: "Проверьте интернет-соединение или смените движок перевода" },
  n_generic: { fa: "خطایی رخ داد؛ دوباره تلاش کن یا موتور ترجمه را عوض کن", en: "Something went wrong; try again or switch the engine" , zh: "出错了，请重试或更换翻译引擎", ru: "Что-то пошло не так; попробуйте ещё раз или смените движок" },
  n_no_stt: { fa: "مرورگر شما از ورودی صوتی پشتیبانی نمی‌کند (پیشنهاد: کروم)", en: "Your browser doesn't support voice input (try Chrome)" , zh: "你的浏览器不支持语音输入（建议用 Chrome）", ru: "Ваш браузер не поддерживает голосовой ввод (попробуйте Chrome)" },
  n_no_tts: { fa: "این مرورگر یا دستگاه خروجی صدا ندارد", en: "This browser or device has no speech output" , zh: "此浏览器或设备没有语音输出", ru: "В этом браузере или на устройстве нет голосового вывода" },
  n_stt_denied: { fa: "دسترسی میکروفون داده نشد", en: "Microphone access was denied" , zh: "未获得麦克风权限", ru: "Доступ к микрофону не предоставлен" },
  n_stt_nospeech: { fa: "صدایی شنیده نشد؛ دوباره تلاش کن", en: "No speech was heard; try again" , zh: "没有听到声音，请重试", ru: "Речь не распознана; попробуйте ещё раз" },
  n_stt_nomic: { fa: "میکروفونی پیدا نشد", en: "No microphone was found" , zh: "未找到麦克风", ru: "Микрофон не найден" },
  n_stt_error: { fa: "ورودی صوتی با خطا مواجه شد", en: "Voice input failed" , zh: "语音输入失败", ru: "Ошибка голосового ввода" },
  n_listening: { fa: "در حال گوش دادن... صحبت کن", en: "Listening... speak now" , zh: "正在聆听……请说话", ru: "Слушаю… говорите" },
  n_copied: { fa: "متن کپی شد", en: "Copied to clipboard" , zh: "文本已复制", ru: "Текст скопирован" },
  n_copy_failed: { fa: "کپی کردن ممکن نشد؛ متن را دستی انتخاب و کپی کن", en: "Couldn't copy; select the text and copy it manually" , zh: "无法复制，请手动选择并复制文本", ru: "Не удалось скопировать; выделите текст и скопируйте вручную" },
  storage_error: { fa: "ذخیره‌سازی روی این دستگاه کار نمی‌کند؛ تاریخچه و تنظیمات بعد از بستن صفحه نمی‌مانند", en: "Saving isn't working on this device; history and settings won't persist after closing the page" , zh: "此设备上无法保存；关闭页面后历史和设置将丢失", ru: "Сохранение на этом устройстве не работает; история и настройки не сохранятся после закрытия страницы" },
  n_clip_empty: { fa: "کلیپ‌بورد خالی است", en: "Clipboard is empty" , zh: "剪贴板是空的", ru: "Буфер обмена пуст" },
  n_clip_denied: { fa: "مرورگر اجازه دسترسی به کلیپ‌بورد نداد", en: "Clipboard access was denied" , zh: "浏览器不允许访问剪贴板", ru: "Браузер не разрешил доступ к буферу обмена" },
  n_email_invalid: { fa: "ایمیل معتبر وارد کن", en: "Enter a valid email" , zh: "请输入有效的邮箱", ru: "Введите корректный email" },
  n_email_saved: { fa: "ایمیل ذخیره شد؛ سهمیه‌ات بیشتر شد", en: "Email saved — your quota is increased" , zh: "邮箱已保存——你的配额已提高", ru: "Email сохранён — ваша квота увеличена" },
  n_email_removed: { fa: "ایمیل حذف شد", en: "Email removed" , zh: "邮箱已删除", ru: "Email удалён" },
  n_history_cleared: { fa: "تاریخچه پاک شد", en: "History cleared" , zh: "历史已清除", ru: "История очищена" },
  n_confirm_clear: { fa: "برای تایید پاک‌سازی، دوباره بزن", en: "Tap again to confirm" , zh: "再点一次确认清除", ru: "Нажмите ещё раз для подтверждения" },

  /* ---------- انتخاب زبان ---------- */
  auto_detect: { fa: "تشخیص خودکار", en: "Auto-detect" , zh: "自动检测", ru: "Автоопределение" },
  search_lang: { fa: "جست‌وجوی زبان...", en: "Search languages..." , zh: "搜索语言……", ru: "Поиск языков…" },
  no_lang: { fa: "زبانی پیدا نشد", en: "No language found" , zh: "未找到语言", ru: "Язык не найден" },

  /* ---------- تاریخچه ---------- */
  history_title: { fa: "تاریخچه ترجمه‌ها", en: "Translation history" , zh: "翻译历史", ru: "История переводов" },
  clear_all: { fa: "پاک کردن همه", en: "Clear all" , zh: "清除全部", ru: "Очистить всё" },
  clear_confirm: { fa: "مطمئنی؟ پاک کن!", en: "Sure? Clear!" , zh: "确定？清除！", ru: "Уверены? Очистить!" },
  tab_all: { fa: "همه ({n})", en: "All ({n})" , zh: "全部（{n}）", ru: "Все ({n})" },
  tab_fav: { fa: "علاقه‌مندی‌ها ({n})", en: "Favorites ({n})" , zh: "收藏（{n}）", ru: "Избранное ({n})" },
  empty_fav_title: { fa: "هنوز چیزی را نشان نکرده‌ای", en: "No favorites yet" , zh: "还没有收藏", ru: "Пока нет избранного" },
  empty_all_title: { fa: "هنوز ترجمه‌ای انجام نشده", en: "No translations yet" , zh: "还没有翻译记录", ru: "Переводов пока нет" },
  empty_fav_desc: { fa: "روی ستاره هر ترجمه بزن تا اینجا ذخیره شود و همیشه در دسترست باشد.", en: "Tap the star on any translation to keep it here." , zh: "点按任意译文上的星标，即可保存到这里。", ru: "Нажмите звезду на любом переводе, чтобы сохранить его здесь." },
  empty_all_desc: { fa: "اولین متنت را بالا بنویس تا ترجمه شود و تاریخچه‌ات اینجا ساخته شود.", en: "Type your first text above and your history will appear here." , zh: "在上方输入你的第一段文本，翻译后历史会显示在这里。", ru: "Введите первый текст выше, и ваша история появится здесь." },
  reuse: { fa: "استفاده مجدد", en: "Reuse" , zh: "再次使用", ru: "Использовать снова" },
  fav_add: { fa: "افزودن به علاقه‌مندی‌ها", en: "Add to favorites" , zh: "添加到收藏", ru: "Добавить в избранное" },
  fav_remove: { fa: "حذف از علاقه‌مندی‌ها", en: "Remove from favorites" , zh: "从收藏中删除", ru: "Убрать из избранного" },
  favorite: { fa: "علاقه‌مندی", en: "Favorite" , zh: "收藏", ru: "Избранное" },

  /* ---------- ویژگی‌ها ---------- */
  f1_title: { fa: "موتورهای ترجمه: گوگل، MyMemory و هوش مصنوعی", en: "Translation engines: Google, MyMemory & AI" , zh: "翻译引擎：Google、MyMemory 和 AI", ru: "Движки перевода: Google, MyMemory и ИИ" },
  f1_desc: {
    fa: "بین موتور گوگل (کیفیت بالا)، MyMemory یا مدل‌های هوش مصنوعی با کلید خودت انتخاب کن، یا حالت خودکار را بگذار تا اگر یکی جواب نداد، دیگری ترجمه کند. متن‌های طولانی هم خودکار تکه‌تکه ترجمه می‌شوند.",
    en: "Pick Google (high quality), MyMemory, or AI models with your own key — or use Auto so one takes over if the other fails. Long texts are split and translated automatically.",
    zh: "可选 Google（高质量）、MyMemory 或用你自己密钥的 AI 模型——或使用自动模式，一个失败时另一个接替。长文本会自动分段翻译。", ru: "Выбирайте Google (высокое качество), MyMemory или модели ИИ с вашим ключом — либо автоматический режим, где один движок подхватывает, если другой не ответил. Длинные тексты делятся и переводятся автоматически." },
  f2_title: { fa: "حریم خصوصی تو دست خودته", en: "Your privacy, your control" , zh: "隐私由你掌控", ru: "Ваша приватность под вашим контролем" },
  f2_desc: {
    fa: "تاریخچه، علاقه‌مندی‌ها و تنظیمات فقط داخل مرورگر خودت (LocalStorage) ذخیره می‌شود و هیچ سروری آن‌ها را نمی‌بیند.",
    en: "History, favorites and settings live only in your browser (LocalStorage) — no server ever sees them.",
    zh: "历史、收藏和设置仅保存在你的浏览器中（LocalStorage）——没有任何服务器能看到。", ru: "История, избранное и настройки живут только в вашем браузере (LocalStorage) — ни один сервер их не видит." },
  f3_title: { fa: "ترجمه با هوش مصنوعی، با کلید خودت", en: "AI translation with your own key" , zh: "用你自己的密钥进行 AI 翻译", ru: "Перевод ИИ с вашим собственным ключом" },
  f3_desc: {
    fa: "کلید API سرویس‌هایی مثل Gemini، OpenAI یا Groq را وارد کن تا با مدل انتخابی‌ات ترجمه‌ای روان‌تر و طبیعی‌تر بگیری. کلید فقط در مرورگر خودت ذخیره می‌شود و درخواست‌ها مستقیم از مرورگر تو به همان سرویس می‌روند؛ هیچ سرور واسطه‌ای وجود ندارد.",
    en: "Add an API key from Gemini, OpenAI, Groq and more to get smoother, more natural translations from the model you choose. The key is stored only in your browser and requests go straight from your browser to that service — there is no middle server.",
    zh: "填入 Gemini、OpenAI、Groq 等服务的 API 密钥，即可用所选模型获得更流畅自然的翻译。密钥仅保存在你的浏览器中，请求从你的浏览器直接发往该服务——没有中间服务器。", ru: "Добавьте API-ключ Gemini, OpenAI, Groq и других сервисов, чтобы получать более плавные и естественные переводы от выбранной модели. Ключ хранится только в вашем браузере, а запросы идут из браузера напрямую в этот сервис — посредников нет." },

  /* ---------- فوتر ---------- */
  footer_powered: { fa: "قدرت‌گرفته از موتورهای ترجمه گوگل و MyMemory • تاریخچه فقط در مرورگر تو ذخیره می‌شود", en: "Powered by Google & MyMemory • History is stored only in your browser" , zh: "由 Google 和 MyMemory 引擎驱动 • 历史仅保存在你的浏览器中", ru: "Работает на движках Google и MyMemory • История хранится только в вашем браузере" },
  footer_made: { fa: "ساخته‌شده با", en: "Made with" , zh: "用心制作", ru: "Сделано с" },

  /* ---------- تنظیمات ---------- */
  settings_title: { fa: "تنظیمات", en: "Settings", zh: "设置", ru: "Настройки" },
  settings_back: { fa: "بازگشت", en: "Back", zh: "返回", ru: "Назад" },
  settings_exit: { fa: "خروج", en: "Exit", zh: "退出", ru: "Выход" },
  set_language: { fa: "زبان برنامه", en: "App language", zh: "应用语言", ru: "Язык приложения" },
  set_language_current: { fa: "زبان فعلی برنامه", en: "Current app language", zh: "当前应用语言", ru: "Текущий язык приложения" },
  set_font: { fa: "قلم برنامه", en: "App font", zh: "应用字体", ru: "Шрифт приложения" },
  font_default: { fa: "وزیرمتن", en: "Vazirmatn", zh: "Vazirmatn", ru: "Vazirmatn" },
  font_default_sub: { fa: "پیش‌فرض برنامه", en: "App default", zh: "应用默认", ru: "По умолчанию" },
  font_hand: { fa: "دستخط", en: "Dastkhat", zh: "Dastkhat", ru: "Dastkhat" },
  font_hand_sub: { fa: "قلم دست‌نویس فارسی", en: "Persian handwriting font", zh: "波斯手写字体", ru: "Персидский рукописный шрифт" },
  font_nastaliq: { fa: "نستعلیق", en: "Nastaliq", zh: "纳斯塔利克", ru: "Насталик" },
  font_nastaliq_sub: { fa: "خوشنویسی کلاسیک", en: "Classic calligraphy", zh: "经典书法", ru: "Классическая каллиграфия" },
  font_custom: { fa: "فونت دلخواه", en: "Custom font", zh: "自定义字体", ru: "Свой шрифт" },
  font_none: { fa: "از گوشی خودت یه فونت اضافه کن", en: "Add a font from your device", zh: "从你的设备添加字体", ru: "Добавь шрифт со своего устройства" },
  font_change: { fa: "تغییر فونت", en: "Change font", zh: "更换字体", ru: "Сменить шрифт" },
  font_remove: { fa: "حذف فونت", en: "Remove font", zh: "删除字体", ru: "Удалить шрифт" },
  font_done: { fa: "فونت دلخواه اعمال شد", en: "Custom font applied", zh: "自定义字体已应用", ru: "Свой шрифт применён" },
  font_err: { fa: "این فایل فونت نیست یا خوانده نشد", en: "This file is not a readable font", zh: "此文件不是可读取的字体", ru: "Этот файл не является читаемым шрифтом" },
  font_add_btn: { fa: "افزودن فونت از گوشی", en: "Add a font from your device", zh: "从设备添加字体", ru: "Добавить шрифт с устройства" },
  font_name_label: { fa: "اسم فونت", en: "Font name", zh: "字体名称", ru: "Название шрифта" },
  font_name_ph: { fa: "مثلاً: فونت موردعلاقه‌ام", en: "e.g. My favorite font", zh: "例如：我喜欢的字体", ru: "Например: мой любимый шрифт" },
  font_add_confirm: { fa: "افزودن فونت", en: "Add font", zh: "添加字体", ru: "Добавить шрифт" },
  font_del_confirm: { fa: "حذف شود؟", en: "Delete?", zh: "删除？", ru: "Удалить?" },
  err_offline_lang: { fa: "این زبان در حالت آفلاین پشتیبانی نمی‌شود", en: "This language isn't supported offline", zh: "此语言不支持离线翻译", ru: "Этот язык не поддерживается офлайн" },
  err_offline_nomodel: { fa: "بستهٔ زبان آفلاین دانلود نشده و اینترنت هم نیست", en: "The offline language pack isn't downloaded and there's no connection", zh: "离线语言包尚未下载且无网络连接", ru: "Офлайн-пакет языка не загружен, а сети нет" },
  dl_offline_model: { fa: "در حال دانلود بستهٔ زبان آفلاین…", en: "Downloading the offline language pack…", zh: "正在下载离线语言包…", ru: "Загрузка офлайн-пакета языка…" },
  font_sample: { fa: "سلام دنیا", en: "Hello world", zh: "你好，世界", ru: "Привет, мир" },
  set_font_size: { fa: "اندازهٔ فونت", en: "Font size", zh: "字体大小", ru: "Размер шрифта" },
  size_small: { fa: "کوچک", en: "Small", zh: "小", ru: "Маленький" },
  size_medium: { fa: "متوسط", en: "Medium", zh: "中", ru: "Средний" },
  size_large: { fa: "بزرگ", en: "Large", zh: "大", ru: "Большой" },
  size_xlarge: { fa: "خیلی بزرگ", en: "Extra large", zh: "特大", ru: "Очень большой" },
  size_sample: { fa: "هر متنی را در یک چشم‌به‌هم‌زدن ترجمه کن", en: "Translate any text in a blink", zh: "眨眼之间翻译任何文本", ru: "Переводите любой текст в мгновение ока" },
  set_voice: { fa: "صدا", en: "Voice", zh: "语音", ru: "Голос" },
  voice_for: { fa: "صدای {lang}", en: "{lang} voice", zh: "{lang}语音", ru: "Голос: {lang}" },
  set_theme: { fa: "تم برنامه", en: "App theme", zh: "应用主题", ru: "Тема приложения" },
  theme_forest: { fa: "زمرد", en: "Emerald", zh: "祖母绿", ru: "Изумруд" },
  theme_midnight: { fa: "لاجورد", en: "Lapis", zh: "青金石", ru: "Лазурит" },
  theme_grape: { fa: "ارغوان", en: "Amethyst", zh: "紫水晶", ru: "Аметист" },
  theme_wine: { fa: "یاقوت", en: "Ruby", zh: "红宝石", ru: "Рубин" },
  theme_light: { fa: "صدف", en: "Pearl", zh: "珍珠", ru: "Жемчуг" },
  theme_auto: { fa: "خودکار (سیستم)", en: "Auto (system)", zh: "自动（系统）", ru: "Авто (система)" },
  set_general: { fa: "رفتار و حریم خصوصی", en: "Behavior & privacy", zh: "行为与隐私", ru: "Поведение и приватность" },
  save_history: { fa: "ذخیرهٔ تاریخچه", en: "Save history", zh: "保存历史", ru: "Сохранять историю" },
  save_history_sub: { fa: "ترجمه‌ها در تاریخچه ذخیره شوند", en: "Keep translations in history", zh: "将译文保存在历史中", ru: "Сохранять переводы в истории" },
  clear_history: { fa: "پاک‌کردن تاریخچه", en: "Clear history", zh: "清除历史", ru: "Очистить историю" },
  settings_cancel: { fa: "انصراف", en: "Cancel", zh: "取消", ru: "Отмена" },
  settings_reset: { fa: "پیش‌فرض", en: "Defaults", zh: "恢复默认", ru: "По умолчанию" },
  set_about: { fa: "دربارهٔ برنامه", en: "About", zh: "关于", ru: "О приложении" },
  about_version: { fa: "نسخه", en: "Version", zh: "版本", ru: "Версия" },
} as const;

export type DictKey = keyof typeof dict;

/** برچسب‌های دوزبانهٔ {fa, en} (نام موتورها، لحن‌ها و…): فارسی برای fa و انگلیسی برای بقیهٔ زبان‌ها */
export function labelFor(lang: UiLang, rec?: { fa: string; en: string }): string {
  if (!rec) return "";
  return lang === "fa" ? rec.fa : rec.en;
}
export type Vars = Record<string, string | number>;

export function translate(lang: UiLang, key: DictKey, vars?: Vars): string {
  let s: string = dict[key][lang];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(String(v));
    }
  }
  return s;
}

export interface I18n {
  lang: UiLang;
  dir: "rtl" | "ltr";
  isFa: boolean;
  setLang: (l: UiLang) => void;
  toggle: () => void;
  /** متن ترجمه‌شده */
  t: (key: DictKey, vars?: Vars) => string;
  /** عدد: در فارسی با ارقام فارسی، در انگلیسی با ارقام لاتین */
  n: (v: string | number) => string;
  /** نام یک زبان (fa / en) با کد آن */
  ln: (code: string) => string;
}

export function createI18n(lang: UiLang, setLang: (l: UiLang) => void): I18n {
  return {
    lang,
    dir: lang === "fa" ? "rtl" : "ltr",
    isFa: lang === "fa",
    setLang,
    toggle: () => setLang(lang === "fa" ? "en" : "fa"),
    t: (key, vars) => translate(lang, key, vars),
    n: (v) => (lang === "fa" ? toFa(v) : String(v)),
    ln: (code) => {
      const l = langByCode(code);
      return lang === "fa" ? l.fa : lang === "en" ? l.en : l.native;
    },
  };
}

export function readStoredLang(): UiLang {
  try {
    const v = localStorage.getItem(UI_LANG_KEY);
    return v === "en" || v === "zh" || v === "ru" ? v : "fa";
  } catch {
    return "fa";
  }
}

export const I18nContext = createContext<I18n>(createI18n("fa", () => {}));
export const useI18n = () => useContext(I18nContext);
