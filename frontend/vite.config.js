import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// publicDir points at the shared results folder, so overview.json, results.json and
// samples.json are served from one place for both the dev server and the build.
export default defineConfig({
  plugins: [react()],
  publicDir: "../results",
});
