import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ["cafen.asia", "www.cafen.asia"],
    proxy: {
      "/api": "http://127.0.0.1:8787"
    }
  }
});
