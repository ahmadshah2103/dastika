import type { ExportedHandler } from "@cloudflare/workers-types";

/**
 * Placeholder for the Buy form.
 *
 * When this is wired up, a POST to /order will:
 * 1. Check the form fields.
 * 2. Forward them to a Google Apps Script web app, whose URL will live in a
 *    Worker secret, never in this repo. The script appends one row to a
 *    Google Sheet.
 * 3. Return a prefilled WhatsApp URL. The browser opens that chat.
 *
 * This stub does none of that. It has no secrets and calls no other service.
 */
const handler: ExportedHandler = {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ ok: true, ready: false });
    }

    if (request.method === "POST" && url.pathname === "/order") {
      return Response.json(
        { ok: false, error: "Orders are not connected yet." },
        { status: 501 },
      );
    }

    return Response.json({ ok: false, error: "Not found." }, { status: 404 });
  },
};

export default handler;
