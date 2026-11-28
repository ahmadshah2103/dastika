/**
 * Bound to the shop spreadsheet: Extensions → Apps Script.
 * Script property ORDERS_SHARED_SECRET must match the Worker secret.
 * Deploy as a web app: execute as the owner, access Anyone.
 * The response never includes the customer's phone or address.
 */
var ORDER_HEADERS = [
  "order id",
  "created at (PKT)",
  "product code",
  "product title",
  "price Rs",
  "channel",
  "payment",
  "payment status",
  "customer name",
  "phone",
  "city",
  "address",
  "notes",
  "status",
  "courier",
  "tracking",
];

function doPost(e) {
  try {
    var expected = PropertiesService.getScriptProperties().getProperty("ORDERS_SHARED_SECRET");
    var body = {};
    try {
      body = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : "{}");
    } catch (parseError) {
      body = {};
    }
    if (!expected || body.secret !== expected) {
      return json_({ ok: false });
    }
    var order = body.order || {};
    var sheet = getOrdersSheet_();
    ensureHeaders_(sheet);
    sheet.appendRow(rowFor_(sheet, order));
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false });
  }
}

function getOrdersSheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName("Orders");
  if (!sheet) {
    sheet = book.insertSheet("Orders");
  }
  return sheet;
}

function ensureHeaders_(sheet) {
  var width = Math.max(sheet.getLastColumn(), ORDER_HEADERS.length, 1);
  var existing = sheet.getRange(1, 1, 1, width).getValues()[0].map(function (value) {
    return String(value || "").trim();
  });
  var used = 0;
  var seen = {};
  existing.forEach(function (header) {
    if (!header) return;
    used += 1;
    seen[header.toLowerCase()] = true;
  });
  if (used === 0) {
    sheet.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]);
    return;
  }
  var col = 0;
  existing.forEach(function (header, index) {
    if (header) col = index + 1;
  });
  ORDER_HEADERS.forEach(function (header) {
    if (seen[header.toLowerCase()]) return;
    col += 1;
    sheet.getRange(1, col).setValue(header);
  });
}

function rowFor_(sheet, order) {
  var width = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0];
  var values = {
    "order id": order.orderId || "",
    "created at (pkt)": order.createdAt || "",
    "product code": order.productCode || "",
    "product title": order.productTitle || "",
    "price rs": order.priceRs === 0 || order.priceRs ? String(order.priceRs) : "",
    channel: "website",
    payment: order.payment || "",
    "payment status": "pending",
    "customer name": order.customerName || "",
    phone: order.phone || "",
    city: order.city || "",
    address: order.address || "",
    notes: order.notes || "",
    status: "new",
    courier: "",
    tracking: "",
  };
  return headers.map(function (header) {
    var key = String(header || "").trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : "";
  });
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
