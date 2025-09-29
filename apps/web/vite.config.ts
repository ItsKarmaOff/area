import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Ensure Vite resolves to a single copy of react/react-dom in this app
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 8081,
  },
});
