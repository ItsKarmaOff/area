import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  outDir: "dist",
  splitting: false,
  sourcemap: true,
  clean: true,
  format: ["esm"], // ou ['esm'] si tu veux vraiment ESM
  target: "node20",
  platform: "node",
  dts: false,
});
