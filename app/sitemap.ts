import type { MetadataRoute } from "next";
import { collections } from "@/data/collections";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/data/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    ...collections.map((c) => ({ url: `${site.url}/collections/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site.url}/product/${p.id}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
