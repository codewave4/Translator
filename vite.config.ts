import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      // لوگوی برنامه (ریشهٔ مخزن) باید کنار خروجی سایت باشد تا آیکون PWA کار کند
      name: "copy-logo",
      closeBundle() {
        const src = path.resolve(__dirname, "logo.png");
        const dest = path.resolve(__dirname, "dist", "logo.png");
        if (fs.existsSync(src)) fs.copyFileSync(src, dest);
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
