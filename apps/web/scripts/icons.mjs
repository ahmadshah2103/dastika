import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const mark = readFileSync(path.join(publicDir, "favicon.svg"));

await sharp(mark).resize(192, 192).png().toFile(path.join(publicDir, "icon-192.png"));
await sharp(mark).resize(512, 512).png().toFile(path.join(publicDir, "icon-512.png"));
await sharp(mark).resize(180, 180).png().toFile(path.join(publicDir, "apple-touch-icon.png"));

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FCF2F3"/>
  <g transform="translate(468 183) scale(8.25)">
    <rect width="32" height="32" rx="8" fill="#9B2335"/>
    <circle cx="16" cy="17.5" r="7" fill="#F7E1E4"/>
    <circle cx="13.6" cy="16.2" r="1.15" fill="#9B2335"/>
    <circle cx="17.2" cy="15.2" r="1.15" fill="#9B2335"/>
    <circle cx="16.2" cy="18.6" r="1.15" fill="#9B2335"/>
    <circle cx="18.6" cy="18" r="1.05" fill="#7E1C2B"/>
  </g>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(path.join(publicDir, "og.png"));
