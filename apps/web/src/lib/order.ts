import { loadProducts, type Product } from "./catalog";
import { site } from "../data/site";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_IN_WINDOW = 5;
const hits = new Map<string, number[]>();

export interface OrderInput {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
  payment: "COD" | "prepaid";
}

export interface PublicOrder {
  orderId: string;
  productTitle: string;
  productCode: string;
  priceRs: number | null;
  name: string;
  city: string;
  payment: "COD" | "prepaid";
}

export function normalizePkMobile(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let digits = trimmed.replace(/[^\d]/g, "");
  if (digits.startsWith("92")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!/^3\d{9}$/.test(digits)) return null;
  return `+92${digits}`;
}

export function cleanText(input: unknown, max: number): string {
  if (typeof input !== "string") return "";
  return input.replace(/\s+/g, " ").trim().slice(0, max);
}

export function orderIdNow(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  for (const byte of bytes) suffix += alphabet[byte % alphabet.length];
  return `DT-${parts.replaceAll("-", "")}-${suffix}`;
}

export function createdAtPkt(date = new Date()): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return `${formatted} PKT`;
}

export function allowOrder(ip: string, now = Date.now()): boolean {
  const key = ip || "unknown";
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_IN_WINDOW) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function findOrderProduct(slug: string): Product | undefined {
  return loadProducts().find((product) => product.slug === slug);
}

export function whatsappForOrder(order: PublicOrder, extra?: { phone?: string; address?: string; notes?: string }): string {
  const lines = [
    `Order ${order.orderId}`,
    order.productCode ? `${order.productTitle} (${order.productCode})` : order.productTitle,
    order.priceRs == null ? "" : `Rs ${new Intl.NumberFormat("en-PK").format(order.priceRs)}`,
    order.name,
    order.city,
    order.payment === "COD" ? "Cash on delivery" : "Pay ahead by Raast or bank transfer",
  ];
  if (extra) {
    if (extra.phone) lines.push(extra.phone);
    if (extra.address) lines.push(extra.address);
    if (extra.notes) lines.push(extra.notes);
  }
  const text = lines.filter(Boolean).join("\n");
  const url = new URL(site.whatsappHref);
  url.searchParams.set("text", text);
  return url.toString();
}
