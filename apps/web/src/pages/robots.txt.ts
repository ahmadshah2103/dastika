import type { APIRoute } from "astro";
import { absoluteUrl } from "../data/site";

// Production is allowed. Cloudflare already sends noindex on preview hostnames.
export const GET: APIRoute = () => {
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
