import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2022",
    cssCodeSplit: false,
    // Vite otherwise emits <link rel="modulepreload"> for the three.js chunk in
    // index.html, so every visitor downloads ~250 KB gz even when the hero
    // canvas never mounts (reduced motion, no WebGL). The chunk is fetched on
    // demand instead, once the page is idle.
    modulePreload: false,
  },
});
