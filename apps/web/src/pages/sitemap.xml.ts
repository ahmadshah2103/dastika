import type { APIRoute } from "astro";
import { absoluteUrl } from "../data/site";
import { loadMakers, loadProducts } from "../lib/catalog";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const GET: APIRoute = () => {
  const paths = [
    "/",
    "/shop",
    "/paintings",
    "/clothes",
    "/makers",
    "/ordering",
    "/delivery",
    "/returns",
    "/care",
    "/privacy",
    "/search",
    ...loadMakers().map((maker) => `/makers/${maker.slug}`),
    ...loadProducts().map((product) => `/products/${product.slug}`),
  ];
  const urls = paths
    .map((path) => `  <url><loc>${escapeXml(absoluteUrl(path))}</loc></url>`)
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
