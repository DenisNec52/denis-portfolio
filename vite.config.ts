import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

declare const process: { env: Record<string, string | undefined> };

// Il sito chiede i progetti al CMS solo se, al momento della build, le variabili ci sono tutte.
// Nel codice pubblicato finisce solo un vero/falso, mai i valori. Dopo averle cambiate serve un nuovo deploy.
const cmsEnabled = ["MONGODB_URI", "ADMIN_PASSWORD_HASH", "SESSION_SECRET"].every((name) => process.env[name]?.trim());

export default defineConfig({
  define: { __CMS_ENABLED__: JSON.stringify(cmsEnabled) },
  plugins: [react(), tailwindcss()],
});
