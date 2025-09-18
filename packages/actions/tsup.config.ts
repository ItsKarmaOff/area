import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/actions.ts"],
  outDir: "dist",
  format: ["esm", "cjs"], // ⬅️ dual
  dts: true, // génère index.d.ts
  sourcemap: false,
  clean: true,
  target: "es2020",
  platform: "neutral", // librairie partagée
  splitting: false,
});
