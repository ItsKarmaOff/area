import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import * as path from "path";
import * as dotenv from "dotenv";
import * as fs from "fs";

// Ensure Vite resolves to a single copy of react/react-dom in this app
export default defineConfig(({ mode }) => {
  const secretsPath = "/etc/secrets/.env";
  if (fs.existsSync(secretsPath)) {
    dotenv.config({ path: secretsPath });
  }

  const env = loadEnv(mode, process.cwd(), "VITE_");

  const combinedEnv = { ...process.env, ...env };

  return {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 8081,
    },
    define: {
      ...Object.fromEntries(
        Object.entries(combinedEnv)
          .filter(([key]) => key.startsWith("VITE_"))
          .map(([key, value]) => [
            `import.meta.env.${key}`,
            JSON.stringify(value),
          ])
      ),
    },
  };
});
