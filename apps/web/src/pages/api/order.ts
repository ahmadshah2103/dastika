import { getSecret } from "astro:env/server";
import {
  allowOrder,
  cleanText,
  createdAtPkt,
  findOrderProduct,
  normalizePkMobile,
  orderIdNow,
  whatsappForOrder,
} from "../../lib/order";

export const prerender = false;

function clientIp(request: Request): string {
  const header = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "";
  return header.split(",")[0]?.trim() || "unknown";
}

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export async function POST({ request }: { request: Request }): Promise<Response> {
  if (!allowOrder(clientIp(request))) {
    return json({ ok: false, error: "Please wait a moment and try again." }, 429);
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Check the form and try again." }, 400);
  }

  if (cleanText(payload.company, 200)) {
    return json({ ok: false, error: "Check the form and try again." }, 400);
  }

  const slug = cleanText(payload.productSlug, 80);
  const product = findOrderProduct(slug);
  if (!product || product.status === "sold") {
    return json({ ok: false, error: "That piece is not available." }, 400);
  }

  const name = cleanText(payload.name, 80);
  const city = cleanText(payload.city, 80);
  const address = cleanText(payload.address, 300);
  const notes = cleanText(payload.notes, 500);
  const phone = normalizePkMobile(typeof payload.phone === "string" ? payload.phone : "");
  const paymentRaw = cleanText(payload.payment, 20);
  const payment = paymentRaw === "prepaid" ? "prepaid" : paymentRaw === "cod" ? "COD" : null;

  if (!name) return json({ ok: false, error: "Add your name." }, 400);
  if (!phone) return json({ ok: false, error: "Use a Pakistani mobile number." }, 400);
  if (!city) return json({ ok: false, error: "Add your city." }, 400);
  if (!address) return json({ ok: false, error: "Add your full address." }, 400);
  if (!payment) return json({ ok: false, error: "Choose how you will pay." }, 400);

  const orderId = orderIdNow();
  const createdAt = createdAtPkt();
  const summary = {
    orderId,
    productTitle: product.title,
    productCode: product.code,
    priceRs: product.price,
    name,
    city,
    payment,
  };
  const savedMessage = whatsappForOrder(summary);
  const fullMessage = whatsappForOrder(summary, { phone, address, notes });

  const scriptUrl = getSecret("ORDERS_SCRIPT_URL");
  const sharedSecret = getSecret("ORDERS_SHARED_SECRET");
  let saved = false;

  if (scriptUrl && sharedSecret) {
    try {
      const response = await fetch(scriptUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          secret: sharedSecret,
          order: {
            orderId,
            createdAt,
            productCode: product.code,
            productTitle: product.title,
            priceRs: product.price ?? "",
            payment,
            customerName: name,
            phone,
            city,
            address,
            notes,
          },
        }),
        signal: AbortSignal.timeout(8000),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
      saved = response.ok && result?.ok === true;
    } catch {
      saved = false;
    }
  }

  return json({
    ok: true,
    orderId,
    saved,
    whatsappUrl: saved ? savedMessage : fullMessage,
  });
}
