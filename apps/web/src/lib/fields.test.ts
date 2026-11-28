import assert from "node:assert/strict";
import { test } from "node:test";
import { HONEYPOT_FIELD, normalizePayment, normalizePkMobile } from "./fields.ts";

test("honeypot name is not an autofill token", () => {
  const lower = HONEYPOT_FIELD.toLowerCase();
  for (const word of ["company", "organization", "organisation", "name", "email", "tel"]) {
    assert.equal(lower.includes(word), false, word);
  }
  assert.equal(HONEYPOT_FIELD, "hp_check_7");
});

test("Pakistani mobiles accept 03, 3, +923, and 923 with spaces or dashes", () => {
  const expected = "+923000000000";
  for (const input of [
    "03000000000",
    "0300 000 0000",
    "0300-000-0000",
    "3000000000",
    "300 000 0000",
    "+923000000000",
    "+92 300 0000000",
    "+92-300-0000000",
    "923000000000",
    "92 300 0000000",
  ]) {
    assert.equal(normalizePkMobile(input), expected, input);
  }
});

test("Pakistani mobiles reject empty and non-mobile numbers", () => {
  for (const input of ["", "   ", "abc", "02123456789", "0300000000", "030000000000", "+11234567890"]) {
    assert.equal(normalizePkMobile(input), null, input);
  }
});

test("payment is accepted case-insensitively", () => {
  for (const input of ["cod", "COD", "Cod", " cod "]) {
    assert.equal(normalizePayment(input), "COD", input);
  }
  for (const input of ["prepaid", "PREPAID", "Prepaid", " prepaid "]) {
    assert.equal(normalizePayment(input), "prepaid", input);
  }
  for (const input of ["", "cash", "card", 1, null]) {
    assert.equal(normalizePayment(input), null, String(input));
  }
});
