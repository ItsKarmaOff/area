import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  outDir: "dist",
  splitting: false,
  sourcemap: true,
  clean: true,
  format: ["cjs"], // ou ['esm'] si tu veux vraiment ESM
  target: "node20",
  platform: "node",
  dts: false,
});
