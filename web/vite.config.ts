import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Local VoiceFlow server. In dev and preview, "/api" is proxied to it, so the
// phone only ever talks to one HTTPS origin (needed for the mic and for installing).
const API_TARGET = process.env.VOICEFLOW_SERVER ?? "http://localhost:8787";
const proxy = { "/api": { target: API_TARGET, changeOrigin: true } };

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png", "icons/favicon-64.png"],
      manifest: {
        id: "/",
        name: "VoiceFlow",
        short_name: "VoiceFlow",
        description: "Hands-free list assistant. Talk or type, and Claude keeps your list.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#f6f7fb",
        theme_color: "#ffffff",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // The app shell works offline; API calls always go to the network.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  // Allow importing the shared state machine and contract from the repo root.
  server: { proxy, fs: { allow: [".."] }, allowedHosts: true },
  preview: { proxy, allowedHosts: true },
});
