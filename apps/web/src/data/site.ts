export const site = {
  name: "Dastika",
  urduName: "دستیکہ",
  description:
    "Small oil paintings and made-to-order clothes from one home in Peshawar. Each piece is made once and never repeated.",
  // One place for the public site URL. Change this line when the domain moves.
  url: "https://dastika.com",
  whatsappDisplay: "+92 349 9888563",
  whatsappHref: "https://wa.me/923499888563",
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, site.url).href;
}

export function whatsappLink(text: string): string {
  const url = new URL(site.whatsappHref);
  url.searchParams.set("text", text);
  return url.toString();
}

export const nav = [
  { id: "shop", href: "/shop", label: "Shop" },
  { id: "paintings", href: "/paintings", label: "Paintings" },
  { id: "clothes", href: "/clothes", label: "Clothes" },
  { id: "makers", href: "/makers", label: "Our makers" },
] as const;

export const menuExtra = [
  { id: "ordering", href: "/ordering", label: "How ordering works" },
] as const;

export const exploreLinks = [
  { href: "/paintings", label: "Paintings" },
  { href: "/clothes", label: "Clothes" },
  { href: "/makers", label: "Our makers" },
  { href: "/ordering", label: "How ordering works" },
] as const;

export const policyLinks = [
  { href: "/delivery", label: "Delivery & COD" },
  { href: "/returns", label: "Returns & alterations" },
  { href: "/care", label: "Care" },
  { href: "/privacy", label: "Privacy" },
] as const;
