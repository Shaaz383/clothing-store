import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import SizeGuide from "@/components/SizeGuide";
import { relatedProducts, inStock, toCatalogProduct } from "@/data/products";
import { getCatalog, getProduct } from "@/lib/catalog";
import { site } from "@/data/site";
import { buildMetadata } from "@/lib/seo";

type Params = { id: string };

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  return (await getCatalog()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) return {};
  return buildMetadata({
    title: p.name,
    description: `${p.name}. ${p.description}`.slice(0, 200),
    path: `/product/${p.id}`,
  });
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const all = await getCatalog();
  const p = all.find((x) => x.id === id);
  if (!p) notFound();
  const related = relatedProducts(p, all, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    description: p.description,
    ...(p.rating && p.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } } : {}),
    category: `${p.gender} ${p.category}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: p.price,
      availability: inStock(p) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/product/${p.id}`,
    },
  };

  return (
    <div className="wrap pt-header">
      <nav aria-label="Breadcrumb" className="pb-8 pt-8 text-[12px] uppercase tracking-[0.16em] text-muted sm:pt-12">
        <Link href="/collections" className="hover:text-ink">Collections</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/collections/${p.collections[0]}`} className="hover:text-ink">{p.collections[0]}</Link>
        <span aria-hidden="true"> / </span>
        <span className="text-ink">{p.name}</span>
      </nav>

      <ProductDetail product={p} sizeGuide={<SizeGuide />} />

      {related.length > 0 && (
        <section aria-labelledby="rel-title" className="pt-24 sm:pt-32">
          <p className="eyebrow">You may also like</p>
          <h2 id="rel-title" className="display mt-5 text-[clamp(1.6rem,3.2vw,2.25rem)]">More to love</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={toCatalogProduct(r)} />
            ))}
          </div>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
