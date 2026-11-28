import { site } from "../data/site";

export type ProductCategory = "painting" | "clothes";
export type ProductStatus = "available" | "sold" | "made-to-order";

export interface Product {
  slug: string;
  title: string;
  code: string;
  maker: string | null;
  category: ProductCategory;
  price: number | null;
  size: string;
  materials: string;
  description: string;
  status: ProductStatus;
  images: string[];
}

export interface Maker {
  slug: string;
  name: string;
  bio: string;
  photo: string;
}

interface ProductFile {
  title?: string;
  code?: string;
  maker?: string | null;
  category?: string;
  price?: number | null;
  size?: string;
  materials?: string;
  description?: string;
  status?: string;
  images?: Array<string | null>;
}

interface MakerFile {
  name?: string;
  bio?: string;
  photo?: string | null;
}

const productFiles = import.meta.glob<ProductFile>("../content/products/*.json", {
  eager: true,
  import: "default",
});

const makerFiles = import.meta.glob<MakerFile>("../content/makers/*.json", {
  eager: true,
  import: "default",
});

function slugFromPath(path: string): string {
  const file = path.split("/").pop() ?? "";
  return file.replace(/\.json$/, "");
}

function isHiddenProduct(slug: string, title: string): boolean {
  return slug === "placeholder-piece" || /^placeholder\b/i.test(title);
}

function asCategory(value: string | undefined): ProductCategory {
  return value === "clothes" ? "clothes" : "painting";
}

function asStatus(value: string | undefined): ProductStatus {
  if (value === "sold" || value === "made-to-order") return value;
  return "available";
}

export function formatRs(amount: number | null): string {
  if (amount == null) return "Ask on WhatsApp";
  return `Rs ${new Intl.NumberFormat("en-PK").format(amount)}`;
}

export function statusLabel(status: ProductStatus): string {
  if (status === "sold") return "Sold";
  if (status === "made-to-order") return "Made to order";
  return "Available";
}

export function askHref(product: Pick<Product, "title" | "code">): string {
  const code = product.code.trim();
  const piece = code ? `${product.title} (${code})` : product.title;
  const url = new URL(site.whatsappHref);
  url.searchParams.set("text", `Hello, I would like to ask about ${piece}.`);
  return url.toString();
}

export function buyHref(product: Pick<Product, "title" | "code">): string {
  const code = product.code.trim();
  const piece = code ? `${product.title} (${code})` : product.title;
  const text = `Hello, I would like to buy ${piece}.`;
  const url = new URL(site.whatsappHref);
  url.searchParams.set("text", text);
  return url.toString();
}

export function loadProducts(): Product[] {
  return Object.entries(productFiles)
    .map(([path, file]) => {
      const slug = slugFromPath(path);
      const title = file.title?.trim() || slug;
      return {
        slug,
        title,
        code: file.code?.trim() ?? "",
        maker: file.maker?.trim() || null,
        category: asCategory(file.category),
        price: typeof file.price === "number" ? file.price : null,
        size: file.size?.trim() ?? "",
        materials: file.materials?.trim() ?? "",
        description: file.description?.trim() ?? "",
        status: asStatus(file.status),
        images: (file.images ?? []).filter((image): image is string => Boolean(image)),
      };
    })
    .filter((product) => !isHiddenProduct(product.slug, product.title))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function loadMakers(): Maker[] {
  return Object.entries(makerFiles)
    .map(([path, file]) => ({
      slug: slugFromPath(path),
      name: file.name?.trim() || slugFromPath(path),
      bio: file.bio?.trim() ?? "",
      photo: file.photo?.trim() ?? "",
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function productsByMaker(slug: string, products = loadProducts()): Product[] {
  return products.filter((product) => product.maker === slug);
}
