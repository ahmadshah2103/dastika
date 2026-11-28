/**
 * Bound to the shop spreadsheet: Extensions → Apps Script.
 * Script property ORDERS_SHARED_SECRET must match the Worker secret.
 * Deploy as a web app: execute as the owner, access Anyone.
 * The response never includes the customer's phone or address.
 *
 * Rows are written onto the shop headers by name. A blank Orders tab gets
 * that header row. An existing header row is never extended.
 */
var ORDER_HEADERS = [
  "Order ID",
  "Date",
  "Item code",
  "Customer name",
  "Phone",
  "City",
  "Address",
  "Channel",
  "Payment",
  "Amount (Rs)",
  "Payment received (Y/N)",
  "Courier",
  "Tracking no.",
  "Shipping cost (Rs)",
  "COD fee (Rs)",
  "Tax withheld (Rs)",
  "Packaging (Rs)",
  "Status",
  "Delivered date",
  "Return window closes",
  "Notes",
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
    var phoneCol = columnOf_(sheet, "Phone");
    if (phoneCol) sheet.getRange(sheet.getLastRow() + 1, phoneCol).setNumberFormat("@");
    sheet.appendRow(rowFor_(sheet, order));
    writePhoneText_(sheet, phoneCol, order.phone);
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
  var width = Math.max(sheet.getLastColumn(), 1);
  var existing = sheet.getRange(1, 1, 1, width).getValues()[0].map(function (value) {
    return String(value || "").trim();
  });
  var used = 0;
  existing.forEach(function (header) {
    if (header) used += 1;
  });
  if (used === 0) {
    sheet.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]);
    SpreadsheetApp.flush();
  }
}

function columnOf_(sheet, name) {
  var width = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0];
  var target = String(name || "").trim().toLowerCase();
  for (var i = 0; i < headers.length; i++) {
    if (String(headers[i] || "").trim().toLowerCase() === target) return i + 1;
  }
  return 0;
}

function rowFor_(sheet, order) {
  var width = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0];
  var values = {
    "order id": order.orderId || "",
    date: dateInPkt_(order.createdAt),
    "item code": order.productCode || "",
    "customer name": order.customerName || "",
    phone: order.phone == null ? "" : String(order.phone),
    city: order.city || "",
    address: order.address || "",
    channel: "website",
    payment: paymentLabel_(order.payment),
    "amount (rs)": amountRs_(order.priceRs),
    "payment received (y/n)": "N",
    courier: "",
    "tracking no.": "",
    "shipping cost (rs)": "",
    "cod fee (rs)": "",
    "tax withheld (rs)": "",
    "packaging (rs)": "",
    status: "new",
    "delivered date": "",
    "return window closes": "",
    notes: order.notes || "",
  };
  return headers.map(function (header) {
    var key = String(header || "").trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : "";
  });
}

function dateInPkt_(createdAt) {
  if (createdAt == null || createdAt === "") return "";
  if (createdAt instanceof Date) {
    if (isNaN(createdAt.getTime())) return "";
    return Utilities.formatDate(createdAt, "Asia/Karachi", "dd/MM/yyyy, HH:mm") + " PKT";
  }
  var raw = String(createdAt).trim();
  if (!raw) return "";
  if (/PKT/i.test(raw)) return raw;
  var date = new Date(raw);
  if (isNaN(date.getTime())) return raw;
  return Utilities.formatDate(date, "Asia/Karachi", "dd/MM/yyyy, HH:mm") + " PKT";
}

function paymentLabel_(payment) {
  var value = String(payment || "").trim();
  if (!value) return "";
  var lower = value.toLowerCase();
  if (lower === "cod") return "COD";
  if (lower === "prepaid") return "Prepaid";
  return value;
}

function amountRs_(priceRs) {
  if (priceRs === "" || priceRs == null) return "";
  var n = typeof priceRs === "number" ? priceRs : Number(priceRs);
  if (!isFinite(n)) return "";
  return n;
}

function writePhoneText_(sheet, phoneCol, phone) {
  if (!phoneCol) return;
  var text = phone == null ? "" : String(phone);
  if (!text) return;
  var cell = sheet.getRange(sheet.getLastRow(), phoneCol);
  cell.setNumberFormat("@");
  SpreadsheetApp.flush();
  cell.setValue(text);
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
