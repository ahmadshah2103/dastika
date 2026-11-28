/**
 * Honeypot field. The name must not look like company, organization, name,
 * email, or tel, or contact autofill fills it and a real order is rejected.
 */
export const HONEYPOT_FIELD = "hp_check_7";

export function cleanText(input: unknown, max: number): string {
  if (typeof input !== "string") return "";
  return input.replace(/\s+/g, " ").trim().slice(0, max);
}

/** Pakistani mobiles: 03…, 3…, +923…, or 923…, with spaces or dashes. */
export function normalizePkMobile(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let digits = trimmed.replace(/[^\d]/g, "");
  if (digits.startsWith("92")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!/^3\d{9}$/.test(digits)) return null;
  return `+92${digits}`;
}

export function normalizePayment(input: unknown): "COD" | "prepaid" | null {
  const value = cleanText(input, 20).toLowerCase();
  if (value === "cod") return "COD";
  if (value === "prepaid") return "prepaid";
  return null;
}
