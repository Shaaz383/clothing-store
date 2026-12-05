import snapshot from "@/data/clothing-snapshot.json";
import { collectionsFor } from "@/data/collections";
import { ACCESSORY_CATEGORIES, ONE_SIZE, type Category, type Color, type Gender, type Product } from "@/data/products";

/**
 * The catalogue comes from a real products API.
 *
 *   API:   DummyJSON (https://dummyjson.com), free, no key needed
 *   Build: the site is exported as static files, so the API is called once, while
 *          building. Rebuild (redeploy) to pick up new products or prices.
 *   Offline: if the API cannot be reached, the bundled copy of the same real data
 *          (data/clothing-snapshot.json) is used and an error is logged.
 *
 * Settings (optional environment variables):
 *   PRODUCTS_API_URL  another API with the same shape (default https://dummyjson.com)
 *   USD_TO_INR        the API prices are in US dollars; this converts them to rupees (default 88)
 */

const API = (process.env.PRODUCTS_API_URL || "https://dummyjson.com").replace(/\/$/, "");
const USD_TO_INR = Number(process.env.USD_TO_INR) > 0 ? Number(process.env.USD_TO_INR) : 88;
const TIMEOUT_MS = 6_000;
const MEMORY_MS = 10 * 60 * 1000;
const RETRY_MS = 30 * 1000;
/** Luxury watches cost lakhs. They do not fit a clothing store, so anything above this (in USD) is skipped. */
const MAX_USD = 1000;

const FEEDS: { slug: string; gender: Gender }[] = [
  { slug: "mens-shirts", gender: "Men" },
  { slug: "tops", gender: "Women" },
  { slug: "womens-dresses", gender: "Women" },
  { slug: "womens-bags", gender: "Women" },
  { slug: "womens-jewellery", gender: "Women" },
  { slug: "sunglasses", gender: "Unisex" },
  { slug: "mens-watches", gender: "Men" },
  { slug: "womens-watches", gender: "Women" },
];

type ApiProduct = {
  id: number;
  title: string;
  description?: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  tags?: string[];
  brand?: string;
  sku?: string;
  availabilityStatus?: string;
  reviews?: unknown[];
  images?: string[];
};

const CLOTHES = ["XS", "S", "M", "L", "XL"];
const MEN_CLOTHES = ["S", "M", "L", "XL", "XXL"];

/**
 * Colourways. The API only photographs one colour of each piece, so the shop's
 * other colours are shown by tinting that same photo in the browser (see
 * ProductDetail): the first swatch is the photo exactly as it arrived, the next
 * three are the other colours the piece is stocked in.
 */
const COLORWAYS: Color[] = [
  { name: "Black", hex: "#1C1B19" },
  { name: "Ivory", hex: "#E9E2D5" },
  { name: "Olive", hex: "#5B6550" },
  { name: "Rust", hex: "#9C4A2E" },
  { name: "Navy", hex: "#28344A" },
  { name: "Sand", hex: "#C6B39A" },
  { name: "Wine", hex: "#5D2A33" },
  { name: "Sage", hex: "#94A18B" },
];

/** Four colours for a piece, picked from its id so they never change between builds. */
function colorways(id: string): Color[] {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 8191;
  const picks = [0, 1, 2].map((k) => COLORWAYS[(h + k * 3) % COLORWAYS.length]);
  return [{ name: "As pictured", hex: "#D9D4C9" }, ...picks];
}

/** Dollars to a rupee price ending in 99, e.g. $19.99 -> ₹1,799. */
const rupees = (usd: number) => Math.max(99, Math.round((usd * USD_TO_INR) / 100) * 100 - 1);

function categoryOf(p: ApiProduct, feed: string): Category {
  const t = `${p.title} ${(p.tags ?? []).join(" ")}`.toLowerCase();
  if (feed.includes("watches")) return "Watches";
  if (feed.includes("bags")) return "Bags";
  if (feed.includes("jewellery")) return "Jewellery";
  if (feed === "sunglasses") return "Eyewear";
  if (/t-?shirt|tshirt/.test(t)) return "T-Shirts";
  if (feed === "mens-shirts") return "Shirts";
  if (/gown|corset|suit|skirt/.test(t)) return "Party Wear";
  return "Dresses";
}

const ACCESSORY = ACCESSORY_CATEGORIES;
const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function toProduct(p: ApiProduct, feed: string, gender: Gender): Product | null {
  const images = (p.images ?? []).filter((u) => typeof u === "string" && u.startsWith("http"));
  if (!p.title || !(p.price > 0) || p.price > MAX_USD || images.length === 0) return null; // skip malformed or luxury rows

  const category = categoryOf(p, feed);
  const accessory = ACCESSORY.includes(category);
  const off = p.discountPercentage ?? 0;
  const list = rupees(p.price);
  const sell = rupees(p.price * (1 - off / 100));
  const sizes = accessory ? [ONE_SIZE] : gender === "Men" ? MEN_CLOTHES : CLOTHES;
  const out = (p.stock ?? 1) <= 0 || p.availabilityStatus === "Out of Stock";
  const rating = typeof p.rating === "number" ? Math.round(p.rating * 10) / 10 : undefined;
  const reviewCount = p.reviews?.length ?? 0;
  const kind = (p.tags ?? []).filter((t) => t !== "clothing" && t !== "fashion accessories" && t !== "eyewear")[0];

  const details: string[] = [];
  if (kind) details.push(`Style: ${titleCase(kind)}`);
  if (p.brand) details.push(`Brand: ${p.brand}`);
  details.push(accessory ? "One size fits most" : `Available in ${sizes[0]} to ${sizes[sizes.length - 1]}`);
  if (rating) details.push(`Customer rating ${rating} / 5`);
  if (p.sku) details.push(`Item code ${p.sku}`);

  return {
    id: String(p.id),
    name: p.title,
    brand: p.brand,
    gender,
    category,
    collections: collectionsFor(String(p.id), `${p.title} ${(p.tags ?? []).join(" ")}`, category),
    price: sell,
    mrp: off >= 1 && list > sell ? list : undefined,
    sizes,
    soldOut: out ? [...sizes] : undefined,
    colors: colorways(String(p.id)),
    images: images.slice(0, 4),
    tag: p.availabilityStatus === "Low Stock" && !out ? "Few left" : rating && rating >= 4.8 ? "Top rated" : off >= 15 ? "Offer" : undefined,
    description: p.description || p.title,
    details,
    rating,
    reviewCount,
  };
}

function build(feeds: { slug: string; gender: Gender; items: ApiProduct[] }[]): Product[] {
  const all = feeds.flatMap(({ slug, gender, items }) => items.map((p) => toProduct(p, slug, gender)).filter((p): p is Product => !!p));
  // Feature the best-rated clothes in stock. They lead the hero and "New in" rows.
  all
    .filter((p) => !ACCESSORY.includes(p.category) && p.sizes.some((s) => !p.soldOut?.includes(s)))
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 8)
    .forEach((p) => (p.featured = true));
  return all;
}

async function fetchFeed(slug: string): Promise<ApiProduct[]> {
  const res = await fetch(`${API}/products/category/${slug}?limit=100`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  const json = (await res.json()) as { products?: ApiProduct[] };
  if (!Array.isArray(json.products)) throw new Error(`${slug}: unexpected response`);
  return json.products;
}

async function load(): Promise<{ products: Product[]; live: boolean }> {
  try {
    const feeds = await Promise.all(FEEDS.map(async (f) => ({ ...f, items: await fetchFeed(f.slug) })));
    const products = build(feeds);
    if (products.length === 0) throw new Error("API returned no usable products");
    return { products, live: true };
  } catch (err) {
    const why = err instanceof Error ? (err.cause instanceof Error ? `${err.message} (${err.cause.message})` : err.message) : String(err);
    console.error(`[catalog] Could not load products from ${API}: ${why}. Showing the bundled copy instead.`);
    const snap = snapshot as Record<string, { products: ApiProduct[] }>;
    return { products: build(FEEDS.map((f) => ({ ...f, items: snap[f.slug]?.products ?? [] }))), live: false };
  }
}

let memo: { until: number; data: Promise<Product[]> } | null = null;

/** All products. Fetched once and remembered, so pages never wait on the API twice. */
export function getCatalog(): Promise<Product[]> {
  if (memo && Date.now() < memo.until) return memo.data;
  const entry = { until: Date.now() + MEMORY_MS, data: null as unknown as Promise<Product[]> };
  entry.data = load().then(({ products, live }) => {
    if (!live) entry.until = Date.now() + RETRY_MS;
    return products;
  });
  memo = entry;
  return entry.data;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return (await getCatalog()).find((p) => p.id === id);
}
