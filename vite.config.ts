import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { env } from "./src/lib/env";

export default ({ mode }: { mode: "development" | "production" }) => {
  console.log(`Started vite server in mode: ${mode}`);

  return defineConfig({
    plugins: [tsconfigPaths(), react(), tailwindcss()],
    server: {
      port: Number(env.PORT),
      allowedHosts: true,
      proxy: {
        "/_logger": {
          target: "http://localhost:" + (Number(env.PORT) + 1),
          changeOrigin: true,
          secure: false,
        },
        "/api/": {
          target: "http://localhost:" + (Number(env.PORT) + 1),
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: Number(env.PORT),
      allowedHosts: true,
      proxy: {
        "/_logger": {
          target: "http://localhost:" + (Number(env.PORT) + 1),
          changeOrigin: true,
          secure: false,
        },
        "/api/": {
          target: "http://localhost:" + (Number(env.PORT) + 1),
          changeOrigin: true,
          secure: false,
        },
      },
    },
  });
};
