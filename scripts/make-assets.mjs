/**
 * Generates the logo, icons and the share image. (Product photos come from the API, nothing to generate.)
 *
 *   npm run assets
 *
 *  - /public/images/logo.png
 *  - /public/og.jpg                           1200×630 link-preview image
 *  - /public/icons/*, /app/icon.svg, /app/apple-icon.png
 *
 * Run it again after changing the name in data/site.ts to refresh the share
 * image and icons. It OVERWRITES the placeholder pictures, so once you have
 * added your own photos, do not run it again (or delete the placeholder part).
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);

const { site } = await import("../data/site.ts");

const FONT = "Poppins, Inter, 'DejaVu Sans', Arial, sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const ensure = (...p) => mkdir(out(...p), { recursive: true });

/** A neutral block with a thin frame and a label. */
function block({ w, h, bg, fg, label, sub }) {
  const size = Math.round(Math.min(w, h) * 0.06);
  return Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <rect x="${w * 0.04}" y="${h * 0.04}" width="${w * 0.92}" height="${h * 0.92}" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="2"/>
  <text x="50%" y="50%" text-anchor="middle" font-family="${FONT}" font-size="${size}" font-weight="500" fill="${fg}" fill-opacity="0.85" letter-spacing="1">${esc(label)}</text>
  <text x="50%" y="${h * 0.5 + size * 1.1}" text-anchor="middle" font-family="${FONT}" font-size="${Math.round(size * 0.36)}" font-weight="400" fill="${fg}" fill-opacity="0.55" letter-spacing="3">${esc(sub.toUpperCase())}</text>
</svg>`);
}

async function jpg(svg, file, quality = 72) {
  await sharp(svg).jpeg({ quality, mozjpeg: true }).toFile(out(file));
}

await ensure("public", "images");


// ── Logo placeholder (square, transparent background) ──────
await sharp(
  Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <rect x="6" y="6" width="180" height="180" rx="14" fill="none" stroke="#E23A18" stroke-width="4"/>
  <text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="500" fill="#E23A18" letter-spacing="5">LOGO</text>
</svg>`),
)
  .png()
  .toFile(out("public/images/logo.png"));

// ── Share image (1200×630) ─────────────────────────────────
await jpg(
  Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#141414"/>
  <rect x="72" y="72" width="56" height="2" fill="#E8815A"/>
  <text x="72" y="330" font-family="${FONT}" font-size="92" font-weight="500" fill="#F5F2EC" letter-spacing="-3">${esc(site.name)}</text>
  <text x="72" y="396" font-family="${FONT}" font-size="30" font-weight="300" fill="#F5F2EC" fill-opacity="0.8">${esc(site.tagline)}</text>
  <text x="72" y="558" font-family="${FONT}" font-size="22" font-weight="500" fill="#E8815A" letter-spacing="5">MEN · WOMEN · SHOP ONLINE</text>
</svg>`),
  "public/og.jpg",
  82,
);

// ── Icons ──────────────────────────────────────────────────
const iconSvg = (size, radius) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#141414"/>
  <g fill="none" stroke="#F5F2EC" stroke-width="${size * 0.065}" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${size * 0.28} ${size * 0.38}H${size * 0.72}L${size * 0.68} ${size * 0.76}H${size * 0.32}Z"/>
    <path d="M${size * 0.40} ${size * 0.38}V${size * 0.31}C${size * 0.40} ${size * 0.22} ${size * 0.44} ${size * 0.18} ${size * 0.50} ${size * 0.18}C${size * 0.56} ${size * 0.18} ${size * 0.60} ${size * 0.22} ${size * 0.60} ${size * 0.31}V${size * 0.38}"/>
  </g>
  <rect x="${size * 0.3}" y="${size * 0.82}" width="${size * 0.4}" height="${Math.max(2, size * 0.025)}" rx="${size * 0.0125}" fill="#E8815A"/>
</svg>`;

await ensure("public", "icons");
await writeFile(out("app/icon.svg"), iconSvg(64, 12).trim());
await sharp(Buffer.from(iconSvg(180, 0))).png().toFile(out("app/apple-icon.png"));
await sharp(Buffer.from(iconSvg(192, 0))).png().toFile(out("public/icons/icon-192.png"));
await sharp(Buffer.from(iconSvg(512, 0))).png().toFile(out("public/icons/icon-512.png"));

console.log("Done: placeholder pictures, logo, icons and share image written.");
