import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Tauri 期望固定端口；浏览器开发同样适用
  server: {
    port: 1420,
    strictPort: true,
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@zip.js") || id.includes("node_modules/fflate")) {
            return "archive-vendor";
          }
          if (id.includes("/src/core/wordlists/") || id.includes("\\src\\core\\wordlists\\")) {
            return "wordlists-data";
          }
        },
      },
    },
  },
});
