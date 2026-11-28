# Orders

Placeholder for the Cloudflare Worker that will take a Buy form submission.

Nothing here is connected. There is no Apps Script URL, no Google Sheet, no WhatsApp number, and no secret. Do not add those to this repo. Do not connect this Worker in the Cloudflare dashboard yet.

## What it will do

1. The shop form sends a `POST` to `/order` on this Worker.
2. The Worker checks the fields, then forwards them to a Google Apps Script web app. That URL will be a Worker secret, set in the dashboard or with `wrangler secret put`, never committed.
3. The script appends one row to a Google Sheet.
4. The Worker responds with a prefilled WhatsApp URL. The browser opens that chat so the buyer can message the shop.

## What the stub does now

`src/index.ts` answers:

- `GET /health` → `{ "ok": true, "ready": false }`
- `POST /order` → `501` and `{ "ok": false, "error": "Orders are not connected yet." }`
- anything else → `404`

It does not read a form body and it does not call another service.

`wrangler.jsonc` names the future Worker `dastika-orders`, separate from the site Worker `dastika`. Wrangler is not installed in this package yet. Check the types with `pnpm check` from the repository root.
