# Launch steps

Do these in order. Do not put the secret in git.

## 1. Deploy the Apps Script

1. Open the shop spreadsheet.
2. Choose Extensions, then Apps Script.
3. Replace the default script with the code in `apps/orders/apps-script/Code.gs`.
4. Open Project settings, then Script properties. Add `ORDERS_SHARED_SECRET` and set it to a long random value. This is the shared secret.
5. Choose Deploy, then New deployment, then Web app.
6. Execute as yourself.
7. Set who has access to Anyone.
8. Deploy, then authorize the app when Google asks.
9. Copy the web app URL. It ends in `/exec`.

The script must stay inside this spreadsheet. It adds a tab named Orders if that tab is missing. If that tab is blank, it writes the shop header row. If a header row is already there, it does not add columns. A request without the shared secret is rejected.

After merging, re-paste `Code.gs` into the sheet's Apps Script, then Deploy > Manage deployments > edit the existing web app > New version > Deploy. The `/exec` URL stays the same.

## 2. Add the two Worker secrets

On the Cloudflare Worker named `dastika`, open Settings, then Variables and secrets. Add both of these as secrets, for Production and for Preview:

- `ORDERS_SCRIPT_URL`: the web app URL from step 1.
- `ORDERS_SHARED_SECRET`: the same value as the script property.

Do not paste either value into the repository.

## 3. Test an order

1. Open an available or made-to-order piece on the site.
2. Place an order with a real Pakistani mobile number. Use a note that you will recognise, so you can find the row.
3. The page should show an order id and an Open WhatsApp pill.
4. On the Orders tab, confirm a new row under the existing headers. Channel is website, Payment is COD or Prepaid, Amount (Rs) is the price, Payment received (Y/N) is N, and Status is new. Courier and Tracking no. stay blank.
5. Delete that test row when you are finished.

If `ORDERS_SCRIPT_URL` is not set yet, the page still opens WhatsApp with the full order, so the order is not lost. The phone and address are not printed on the page.

## 4. Domain, later

Leave this until the domain is ready, on about 30 Nov.

1. In Cloudflare, attach the domain to the Worker `dastika`.
2. If the public address is not already `https://dastika.com`, change `url` in `apps/web/src/data/site.ts` and rebuild. That one line sets the canonical address, the share links, the sitemap, and `robots.txt`.
3. Confirm the GitHub app still has the callback `https://dastika.com/api/keystatic/github/oauth/callback`, then sign in to Keystatic on the new address.
