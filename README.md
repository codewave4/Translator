<div align="center">

  <p>
    <a href="https://bytex95.github.io/Translator/">
      <img src="logo.png" width="128" height="128" alt="Translator Logo" />
    </a>
  </p>

  <h1>Translator</h1>
  <h3>Intelligent, Privacy-First Persian ↔ English Engine</h3>

  <p>
    A blazing-fast client-side translator with zero backend tracking, dual free engines, and Bring-Your-Own-Key (BYOK) AI acceleration.
  </p>

  <p>
    <code>Built with React 19 + TypeScript + Tailwind CSS</code>
  </p>

  <p>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/REACT-19.2-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React 19" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TYPESCRIPT-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/TAILWIND_CSS-v4-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS" /></a>
    <a href="https://bytex95.github.io/Translator/"><img src="https://img.shields.io/badge/DEPLOY-GITHUB_PAGES-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-e11d48?style=for-the-badge" alt="MIT License" /></a>
  </p>

  <p>
    <a href="https://github.com/bytex95/Translator/stargazers"><img src="https://img.shields.io/github/stars/bytex95/Translator?style=for-the-badge&color=2563eb" alt="GitHub Stars" /></a>
    <a href="https://github.com/bytex95/Translator/network/members"><img src="https://img.shields.io/github/forks/bytex95/Translator?style=for-the-badge&color=2563eb" alt="GitHub Forks" /></a>
    <a href="https://github.com/bytex95/Translator/commits/main"><img src="https://img.shields.io/github/last-commit/bytex95/Translator?style=for-the-badge&color=10b981" alt="Last Commit" /></a>
    <a href="https://github.com/bytex95/Translator"><img src="https://img.shields.io/github/repo-size/bytex95/Translator?style=for-the-badge&color=64748b" alt="Repo Size" /></a>
  </p>

  <p>
    <a href="https://bytex95.github.io/Translator/"><strong>🚀 Launch Web App</strong></a> •
    <a href="#-core-capabilities">✨ Core Features</a> •
    <a href="#-how-it-works">🔄 How It Works</a> •
    <a href="#-supported-ai-providers-byok">🤖 AI Providers</a> •
    <a href="#-zero-knowledge-privacy">🔒 Privacy</a>
  </p>

</div>

---

## 🌟 Why Translator?

Most modern web translators require server-side proxies, user logins, or harvest your input for tracking. **Translator** was built with a different philosophy:

- ⚡ **Zero Setup & Free Forever:** Instant translation without accounts or credit cards.
- 🔒 **100% Client-Side:** Everything executes directly in your browser. No intermediary backend or telemetry.
- 🧠 **Bring-Your-Own-Key AI:** Want human-level literary translations? Connect your own API key from 11 AI providers and pay only pennies directly to the providers.
- 🎙️ **Voice & Audio First:** Dictate with your voice and listen to authentic native pronunciation.
- 🎨 **Persian Heritage UI:** Designed with authentic Persian Girih geometric motifs and seamless RTL ↔ LTR transitions.

---

## 🔄 How It Works

```text
 ┌──────────────────┐
 │ 🎙️ Voice / Text  │ ──> Automatic Language Detection (Persian, English, etc.)
 └────────┬─────────┘
          │
          ▼
 ┌────────────────────────────────────────────────────────┐
 │                   Translation Engine                   │
 ├──────────────────────────┬─────────────────────────────┤
 │   ⚡ Default Free Mode   │     🤖 Smart AI Mode        │
 │   Google Translate API   │     Google Gemini           │
 │   MyMemory Translation   │     OpenAI · Groq           │
 │   (No Key Required)      │     Mistral · OpenRouter    │
 │                          │     + 6 more providers      │
 └──────────────────────────┴─────────────────────────────┘
          │
          ▼
 ┌──────────────────┐
 │ 🔊 Speech & Save │ ──> Native Text-to-Speech, Dictionary Card,
 └──────────────────┘     Local History & Favorites
```

---

## ✨ Core Capabilities

| Capability | What It Does | Benefit |
| :--- | :--- | :--- |
| **🌐 Free Multi-Engine** | Automatic routing between Google Translate and MyMemory | Translates instantly with no quota limits or setup |
| **🤖 BYOK AI Acceleration** | Direct browser-to-API calls to 11 AI providers, with the live model list fetched from each provider | Superior nuance, tone adjustment, and literary flow |
| **💬 AI Chat** | Streaming chat with your chosen provider, plus a quick model switcher right in the chat header | Ask follow-ups, rephrase, and learn — without leaving the app |
| **🛡️ Self-Healing Models** | Models that stop working are marked automatically and moved aside; the key test retries the next working model on its own | A retired model never blocks your key or your translation again |
| **📖 Dictionary Card** | For single words and short phrases: meanings, parts of speech, and example sentences | Learn the word, not just its translation |
| **⚖️ Engine Comparison** | Google, MyMemory, and your own key run side-by-side with per-engine response times | Pick the best translation, every time |
| **🎙️ Speech-to-Text (STT)** | Real-time speech dictation powered by Web Speech API | Hands-free translation for quick conversations |
| **🔊 Text-to-Speech (TTS)** | Native browser pronunciation with per-language voice choice and playback speed (long-press a speaker button) | Hear accurate phonetics in the voice you prefer |
| **⭐ History & Favorites** | Persistent local translation history; favorites stay pinned beyond the history cap | Your glossary is always one tap away — stored only in your browser |
| **🌓 Persian-Inspired Design** | Authentic Girih geometric patterns with dark/light themes | Easy on the eyes with instant RTL (فارسی) and LTR (English) toggle |

---

## 🤖 Supported AI Providers (BYOK)

Switch from standard dictionary translation to state-of-the-art Large Language Models using your own API key. Model lists are fetched live from each provider, so new models appear automatically. Keys never leave your browser:

| Provider | Recommended Models | Free Tier? | Best For |
| :--- | :--- | :---: | :--- |
| **Google Gemini** | `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite` | ✅ Free Key | High speed, generous free quota, nuanced Persian idioms |
| **Groq Cloud** | `openai/gpt-oss-120b`, `openai/gpt-oss-20b` | ✅ Free Key | Instantaneous speed (500+ tokens/sec) |
| **OpenRouter** | `google/gemma-4-31b-it:free`, any model ID | Optional | Access hundreds of open-source models under one key |
| **Cerebras** | `gpt-oss-120b` | ✅ Free Key | Wafer-scale inference speed |
| **OpenAI** | `gpt-4o-mini`, `gpt-4.1-mini`, `gpt-4.1` | 💳 Pay-as-you-go | Industry standard for formal business and technical texts |
| **Mistral AI** | `mistral-small-latest`, `mistral-large-latest` | 💳 Subscription | Fluent multilingual understanding |
| **DeepSeek** | `deepseek-chat`, `deepseek-reasoner` | 💳 Pay-as-you-go | Strong quality at very low cost |
| **xAI (Grok)** | `grok-4.3`, `grok-4.7` | 💳 Pay-as-you-go | Grok reasoning models |
| **Together AI** | `meta-models/Muse-Glimmer-30B` | ✅ Free Key | Open models, hosted fast |
| **Fireworks AI** | `gpt-oss-120b`, `kimi-k2-instruct` | ✅ Free Key | Serverless open-model inference |
| **SambaNova** | `MiniMax-M3.1-Flash`, `gpt-oss-120b` | ✅ Free Key | RDU-accelerated open models |

Five writing tones (default, formal, friendly, colloquial, literary) shape every AI translation.

---

## 🌍 Supported Languages

The application supports seamless bi-directional translation across 28 languages:

```text
 🇮🇷 Persian (فارسی)      🇬🇧 English           🇸🇦 Arabic (العربية)    🇹🇷 Turkish (Türkçe)
 🇫🇷 French (Français)   🇩🇪 German (Deutsch)  🇪🇸 Spanish (Español)   🇮🇹 Italian (Italiano)
 🇷🇺 Russian (Русский)   🇨🇳 Chinese (中文)    🇯🇵 Japanese (日本語)   🇰🇷 Korean (한국어)
 🇮🇳 Hindi (हिन्दी)       🇵🇹 Portuguese        🇳🇱 Dutch (Nederlands)  🇸🇪 Swedish (Svenska)
 🇵🇱 Polish (Polski)     🇺🇦 Ukrainian         🇮🇩 Indonesian          🇲🇾 Malay
 🇹🇭 Thai                🇻🇳 Vietnamese        🇵🇰 Urdu (اردو)         🇦🇫 Pashto (پښتو)
 Kurdish (Kurdî)         🇦🇿 Azerbaijani       🇹🇯 Tajik (Тоҷикӣ)      🇧🇩 Bengali (বাংলা)
```

---

## 🔒 Zero-Knowledge Privacy

Your data belongs strictly to you:
- **No Analytics or Trackers:** No Google Analytics, no telemetry, no tracking cookies.
- **Client-Side Storage:** Translation history and API keys reside exclusively in your browser’s `localStorage`.
- **Direct Network Traffic:** Requests are dispatched directly from your browser to Google / MyMemory / AI provider endpoints over encrypted HTTPS.
- **Works Offline:** After the first load, the app opens even without a connection.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  Crafted with ❤️ by <a href="https://github.com/bytex95"><strong>bytex95</strong></a> • Community & Updates on <a href="https://t.me/DeepRed_Code"><strong>Telegram</strong></a>
</div>
