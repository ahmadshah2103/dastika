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

The script checks the shared secret, then appends one row on the `Orders` tab, under the headers already on that tab. It does not add columns when a header row is already there. If the tab is blank, it writes the shop headers: Order ID, Date, Item code, Customer name, Phone, City, Address, Channel, Payment, Amount (Rs), Payment received (Y/N), Courier, Tracking no., Shipping cost (Rs), COD fee (Rs), Tax withheld (Rs), Packaging (Rs), Status, Delivered date, Return window closes, Notes. The response is only `{ "ok": true }` or `{ "ok": false }`.

Each order is matched to those headers by name. Order ID, customer name, phone, city, address, and notes come from the order. Date is `createdAt` in PKT (Asia/Karachi). Item code is the product code. Channel is `website`. Payment is `COD` or `Prepaid`. Amount (Rs) is the price as a number. Payment received (Y/N) is `N`. Status is `new`. Courier, tracking, and the other operational columns are left blank. The phone cell is plain text so the leading + stays.

After merging, re-paste `Code.gs` into the sheet's Apps Script, then Deploy > Manage deployments > edit the existing web app > New version > Deploy. The `/exec` URL stays the same.

If `ORDERS_SCRIPT_URL` is not set on the Worker, the site still gives the buyer an order id and a WhatsApp message with the order, so it is not lost.
