import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// بازشدن آفلاین: سرویس‌ورکرِ سبکِ network-first برای سند اپ (فقط در بیلد نهایی)
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* بدون سرویس‌ورکر هم اپ کامل کار می‌کند */
    });
  });
}
