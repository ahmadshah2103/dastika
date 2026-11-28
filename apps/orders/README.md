# Orders

The shop has one Cloudflare deploy: the site Worker. The Buy form posts to `/api/order` on that Worker.

This folder holds the Google Apps Script that writes the sheet. It is not a second Worker, and it is not connected from the dashboard.

## Apps Script

`apps-script/Code.gs` is bound to the shop spreadsheet.

1. Open the spreadsheet, then Extensions → Apps Script.
2. Paste `Code.gs` over the default script.
3. Project settings → Script properties → add `ORDERS_SHARED_SECRET`. Use the same value as the Worker secret. Do not commit it.
4. Deploy → New deployment → Web app. Execute as yourself. Who has access: Anyone. Authorize the app.
5. Copy the web app URL into the Worker secret `ORDERS_SCRIPT_URL`.

The script checks the shared secret, then appends one row on the `Orders` tab. Missing columns are added at the end. The response is only `{ "ok": true }` or `{ "ok": false }`.

If `ORDERS_SCRIPT_URL` is not set on the Worker, the site still gives the buyer an order id and a WhatsApp message with the order, so it is not lost.
