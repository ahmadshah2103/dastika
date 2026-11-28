import { defineConfig } from "astro/config";

// /admin is reserved for Keystatic in GitHub mode. That integration is the
// next phase and needs a deployed URL, so it is not installed here.
// Do not add src/pages/admin.
export default defineConfig({
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
  },
});
