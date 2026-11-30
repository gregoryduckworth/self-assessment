import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // BASE_PATH sets the public path the app is served from, e.g. "/self-assessment/"
  // for GitHub Pages. Read from the environment or a .env file; defaults to "/"
  // for local dev and docker-compose.
  const { BASE_PATH } = loadEnv(mode, ".", "BASE_PATH");

  return {
    base: BASE_PATH || "/",
    plugins: [react(), tailwindcss()],
    server: {
      host: "0.0.0.0",
      port: 5173,
    },
    preview: {
      host: "0.0.0.0",
      port: 4173,
    },
  };
});
