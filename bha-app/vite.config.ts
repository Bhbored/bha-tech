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
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            includeDependenciesRecursively: false,
            groups: [
              { name: "gsap", test: /node_modules[\\/]gsap[\\/]/ },
              { name: "three-core", test: /three[\\/]build[\\/]three\.core\.js/ },
              { name: "three-webgl", test: /three[\\/]build[\\/]three\.module\.js/ },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    test: {
      environment: "node",
      include: ["tests/unit/**/*.test.ts"],
    },
server: {
  host: "127.0.0.1",
  strictPort: true,
  allowedHosts: [
    "transaction-belfast-notifications-cabinet.trycloudflare.com",
  ],
  proxy: { "/api": backend },
},    
preview: { proxy: { "/api": backend } },
  };
});
