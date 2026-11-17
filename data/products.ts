/**
 * Product types and small helpers.
 *
 * The products themselves are NOT written here any more. They come from a real
 * products API at build time (see lib/catalog.ts). To change which items appear
 * in which collection, edit data/collections.ts.
 */

export const genders = ["Men", "Women", "Unisex"] as const;
export type Gender = (typeof genders)[number];

/** Shown as chips on the Shop page. */
export const categories = ["Shirts", "T-Shirts", "Dresses", "Party Wear", "Bags", "Eyewear", "Jewellery", "Watches"] as const;
export type Category = (typeof categories)[number];

export type CollectionSlug = "winter" | "summer" | "casual" | "party" | "accessories";

export type Color = { name: string; hex: string };

export type Product = {
  id: string;
  name: string;
  brand?: string;
  gender: Gender;
  category: Category;
  collections: CollectionSlug[];
  price: number;
  mrp?: number;
  sizes: string[];
  soldOut?: string[];
  colors: Color[];
  /** Photos from the API. [0] is the main one, [1] shows on hover. */
  images: string[];
  tag?: string;
  description: string;
  details: string[];
  rating?: number;
  reviewCount?: number;
  featured?: boolean;
};

/**
 * The trimmed product the browser actually needs: no description, no details list
 * and at most two photos. The full `Product` is only ever sent to server
 * components, so pages do not ship text and image URLs nobody reads.
 */
export type CatalogProduct = Omit<Product, "description" | "details" | "brand" | "reviewCount" | "featured">;

export function toCatalogProduct(p: Product): CatalogProduct {
  return {
    id: p.id,
    name: p.name,
    gender: p.gender,
    category: p.category,
    collections: p.collections,
    price: p.price,
    mrp: p.mrp,
    sizes: p.sizes,
    soldOut: p.soldOut,
    colors: p.colors,
    images: p.images.slice(0, 2),
    tag: p.tag,
    rating: p.rating,
  };
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const discountPercent = (p: Pick<Product, "price" | "mrp">) =>
  p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

export const inStock = (p: Pick<Product, "sizes" | "soldOut">) => p.sizes.some((s) => !p.soldOut?.includes(s));

export const ONE_SIZE = "One size";

/** Pieces from the same collection first, then the same category. Pass the full list. */
export function relatedProducts(p: Product, all: Product[], limit = 4): Product[] {
  const score = (q: Product) =>
    (q.collections.some((c) => p.collections.includes(c)) ? 2 : 0) + (q.category === p.category ? 2 : 0) + (q.gender === p.gender ? 1 : 0);
  return all
    .filter((q) => q.id !== p.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export const ACCESSORY_CATEGORIES: readonly Category[] = ["Bags", "Eyewear", "Jewellery", "Watches"];
