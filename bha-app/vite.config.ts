import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const envDirectory = fileURLToPath(new URL("../", import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDirectory, "");
  const backend = `http://127.0.0.1:${env.PORT ?? "4300"}`;
  return {
    envDir: envDirectory,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    test: {
      environment: "node",
      include: ["tests/unit/**/*.test.ts"],
    },
    server: { host: "127.0.0.1", strictPort: true, proxy: { "/api": backend } },
    preview: { proxy: { "/api": backend } },
  };
});
