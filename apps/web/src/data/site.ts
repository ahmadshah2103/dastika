export const site = {
  name: "Dastika",
  urduName: "دستیکہ",
  description:
    "Small oil paintings and made-to-order clothes from one home in Peshawar. Each piece is made once and never repeated.",
  // Display text matches the approved footer. There is no shop number yet,
  // so the link does not include a handset. Replace both before launch.
  whatsappDisplay: "+92 300 XXXXXXX",
  whatsappHref: "https://wa.me/",
} as const;

export const nav = [
  { id: "shop", href: "/shop", label: "Shop" },
  { id: "paintings", href: "/paintings", label: "Paintings" },
  { id: "clothes", href: "/clothes", label: "Clothes" },
  { id: "makers", href: "/makers", label: "Our makers" },
] as const;

export const menuExtra = [
  { id: "ordering", href: "/ordering", label: "How ordering works" },
] as const;

export const laterPages = {
  shop: {
    title: "Shop",
    lede: "The drop will be listed on this page.",
  },
  paintings: {
    title: "Paintings",
    lede: "Oil and acrylic paintings, one of each, will be listed here.",
  },
  clothes: {
    title: "Clothes",
    lede: "Made-to-order clothes will be listed here.",
  },
  makers: {
    title: "Our makers",
    lede: "The people who paint and stitch will be introduced here.",
  },
  ordering: {
    title: "How ordering works",
    lede: "How to reserve a piece, pay, and receive it will be written here.",
  },
  search: {
    title: "Search",
    lede: "Search comes in a later phase.",
  },
  delivery: {
    title: "Delivery and COD",
    lede: "Delivery across Pakistan, and cash on delivery, will be explained here.",
  },
  returns: {
    title: "Returns and alterations",
    lede: "Returns and alterations will be explained here.",
  },
  care: {
    title: "Care",
    lede: "How to care for a painting or a garment will be written here.",
  },
  privacy: {
    title: "Privacy",
    lede: "How Dastika handles your details will be written here.",
  },
} as const;

export type LaterSlug = keyof typeof laterPages;

export const exploreLinks = [
  { href: "/paintings", label: "Paintings" },
  { href: "/clothes", label: "Clothes" },
  { href: "/makers", label: "Our makers" },
] as const;

export const policyLinks = [
  { href: "/delivery", label: "Delivery & COD" },
  { href: "/returns", label: "Returns & alterations" },
  { href: "/care", label: "Care" },
  { href: "/privacy", label: "Privacy" },
] as const;
