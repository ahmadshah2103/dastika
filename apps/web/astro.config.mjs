import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import { defineConfig, envField } from "astro/config";

// The shop stays static. Keystatic injects /keystatic and /api/keystatic
// with prerender: false, so only those routes run on the Worker.
export default defineConfig({
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
  },
  session: false,
  adapter: cloudflare({
    imageService: "compile",
    prerenderEnvironment: "node",
  }),
  integrations: [react(), keystatic()],
  vite: {
    ssr: {
      external: ["sharp"],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react-dom/server",
        "react-dom/server.edge",
      ],
    },
  },
  env: {
    schema: {
      KEYSTATIC_GITHUB_CLIENT_ID: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      KEYSTATIC_GITHUB_CLIENT_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      KEYSTATIC_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
      ORDERS_SCRIPT_URL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      ORDERS_SHARED_SECRET: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
});
