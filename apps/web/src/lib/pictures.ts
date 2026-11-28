import { existsSync } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [480, 960, 1440];

export interface OptimizedImage {
  src: string;
  srcset: string;
  width: number;
  height: number;
}

function publicRoot(): string {
  return path.resolve(process.cwd(), "public");
}

export async function optimizePublicImage(src: string): Promise<OptimizedImage | null> {
  if (!src.startsWith("/images/")) return null;
  const file = path.join(publicRoot(), src);
  if (!existsSync(file)) return null;

  const source = sharp(file, { failOn: "none" }).rotate();
  const meta = await source.metadata();
  if (!meta.width || !meta.height) return null;

  const parsed = path.parse(file);
  const sizedDir = path.join(parsed.dir, "sized");
  await mkdir(sizedDir, { recursive: true });
  const sourceStat = await stat(file);
  const publicDir = path.posix.dirname(src);
  const variants: Array<{ href: string; width: number }> = [];

  for (const width of WIDTHS) {
    const targetWidth = Math.min(width, meta.width);
    const name = `${parsed.name}-${targetWidth}.webp`;
    const out = path.join(sizedDir, name);
    let fresh = false;
    if (existsSync(out)) {
      const outStat = await stat(out);
      fresh = outStat.mtimeMs >= sourceStat.mtimeMs;
    }
    if (!fresh) {
      await sharp(file, { failOn: "none" })
        .rotate()
        .resize({ width: targetWidth, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(out);
    }
    variants.push({ href: `${publicDir}/sized/${name}`, width: targetWidth });
  }

  const unique = [...new Map(variants.map((variant) => [variant.href, variant])).values()];
  const largest = unique[unique.length - 1];
  if (!largest) return null;
  return {
    src: largest.href,
    srcset: unique.map((variant) => `${variant.href} ${variant.width}w`).join(", "),
    width: meta.width,
    height: meta.height,
  };
}
