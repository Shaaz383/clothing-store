import type { CollectionSlug, Product } from "./products";

/**
 * COLLECTIONS: edit the text here. To move a piece into a collection, add its
 * product id (as shown in the web address /product/<id>) to `pick`.
 * Anything not listed is placed automatically from its name and type (see `match`).
 */
export type Collection = {
  slug: CollectionSlug;
  title: string;
  kicker: string;
  line: string;
  blurb: string;
  /** campaign photo for the collection card and the collection page header, in /public/images */
  image?: string;
  /** soft background tint behind the product photos (light colour, keep it pale) */
  tint: string;
  /** big word shown in the hero and on collection pages */
  mark: string;
  /** product ids always included */
  pick: string[];
  /** keywords that also place a product here */
  match: RegExp;
  /** pieces of these categories are included automatically */
  categories?: string[];
};

export const collections: Collection[] = [
  {
    slug: "winter",
    title: "Winter Collection",
    kicker: "Autumn / Winter",
    line: "Layer up. Look sharp.",
    blurb: "Checks, tartans, tailored suits and leather. Warm pieces that still turn heads.",
    image: "/images/collection-winter.jpg",
    tint: "#DDE3EA",
    mark: "Winter",
    pick: ["83", "85", "87", "164", "166", "173", "178", "181"],
    match: /plaid|tartan|check|wool|suit|leather|knit|jacket|coat|sweater/i,
  },
  {
    slug: "summer",
    title: "Summer Collection",
    kicker: "Spring / Summer",
    line: "Light fabrics. Bright days.",
    blurb: "Easy frocks, breezy shirts and sunglasses for long sunny days.",
    image: "/images/collection-summer.jpg",
    tint: "#F3E5CC",
    mark: "Summer",
    pick: ["84", "86", "154", "155", "158", "162", "163", "165", "184"],
    match: /summer|frock|short|linen|tee|t-shirt|sun/i,
  },
  {
    slug: "casual",
    title: "Casual Wear",
    kicker: "Everyday",
    line: "Made for every day.",
    blurb: "Comfortable shirts, easy dresses and simple pieces you will reach for again and again.",
    image: "/images/collection-casual.jpg",
    tint: "#E7E4DD",
    mark: "Casual",
    pick: ["83", "84", "85", "86", "87", "162", "165", "180", "93", "175"],
    match: /casual|shirt|tee|t-shirt|backpack|frock/i,
  },
  {
    slug: "party",
    title: "Party Edit",
    kicker: "After dark",
    line: "Dress for the night.",
    blurb: "Gowns, corsets, statement earrings and bags. For weddings, dinners and big nights out.",
    image: "/images/collection-party.jpg",
    tint: "#EBDDE0",
    mark: "Party",
    pick: ["172", "174", "177", "178", "179", "181", "182", "183", "184", "157"],
    match: /gown|party|corset|evening|earring|prada/i,
  },
  {
    slug: "accessories",
    title: "Accessories",
    kicker: "Finishing touches",
    line: "The details that finish it.",
    blurb: "Bags, sunglasses, jewellery and watches to complete the look.",
    image: "/images/collection-accessories.jpg",
    tint: "#E3E6DC",
    mark: "Accessories",
    pick: [],
    match: /(?!)/,
    categories: ["Bags", "Eyewear", "Jewellery", "Watches"],
  },
];

export const collectionBySlug = Object.fromEntries(collections.map((c) => [c.slug, c])) as Record<CollectionSlug, Collection>;

/**
 * Which collections a product belongs to. `rawId` is the API id (before the m-/w- prefix).
 * Products you listed in `pick` go exactly where you put them; any other product
 * (for example from your own API) is placed by its name and type.
 */
export function collectionsFor(rawId: string, text: string, category: string): CollectionSlug[] {
  const curated = collections.some((c) => c.pick.includes(rawId));
  const out = collections
    .filter((c) => (c.categories ? c.categories.includes(category) : curated ? c.pick.includes(rawId) : c.match.test(text)))
    .map((c) => c.slug);
  return out.length ? out : ["casual"];
}

export const inCollection = (all: Product[], slug: CollectionSlug) => all.filter((p) => p.collections.includes(slug));
