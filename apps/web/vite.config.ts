import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Ensure Vite resolves to a single copy of react/react-dom in this app
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      react: path.resolve(__dirname, "node_modules", "react"),
      "react-dom": path.resolve(__dirname, "node_modules", "react-dom"),
    },
  },
});
