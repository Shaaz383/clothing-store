import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Marquee from "@/components/Marquee";
import ProductCard from "@/components/ProductCard";
import { collectionBySlug, collections, inCollection } from "@/data/collections";
import { toCatalogProduct, type CollectionSlug } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = collectionBySlug[slug as CollectionSlug];
  if (!c) return {};
  return buildMetadata({ title: c.title, description: c.blurb, path: `/collections/${c.slug}` });
}

export default async function CollectionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = collectionBySlug[slug as CollectionSlug];
  if (!c) notFound();
  const items = inCollection(await getCatalog(), c.slug);

  return (
    <div className="pt-header">
      <header className="relative overflow-hidden" style={{ background: c.tint, color: "#111" }}>
        <span aria-hidden="true" className="outline-text display pointer-events-none absolute -bottom-10 left-0 select-none whitespace-nowrap text-[clamp(8rem,28vw,24rem)] font-bold uppercase leading-none tracking-[-0.05em] opacity-20">{c.mark}</span>
        <div className="wrap relative pb-16 pt-16 sm:pb-24 sm:pt-24">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className={c.image ? "lg:col-span-7" : "lg:col-span-12"}>
              <nav aria-label="Breadcrumb" className="text-[12px] uppercase tracking-[0.16em] text-[#111]/60">
                <Link href="/collections" className="hover:text-[#111]">Collections</Link> / <span className="text-[#111]">{c.mark}</span>
              </nav>
              <p className="fade-up mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111]/70">{c.kicker}</p>
              <h1 className="display mt-3 text-[clamp(3rem,9vw,7.5rem)] font-bold leading-[0.95]">
                <span className="line-mask"><span>{c.title}</span></span>
              </h1>
              <p className="fade-up mt-5 max-w-lg text-lg text-[#111]/75" style={{ "--d": "300ms" } as React.CSSProperties}>{c.blurb}</p>
              <p className="fade-up mt-6 text-[13px] font-semibold uppercase tracking-[0.16em]" style={{ "--d": "400ms" } as React.CSSProperties}>{items.length} pieces</p>
            </div>
            {c.image && (
              <div className="hidden justify-self-start sm:block lg:col-span-5 lg:justify-self-end">
                <div className="fade-up relative aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-t-[999px] rounded-b-[24px] bg-white/50 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]" style={{ "--d": "250ms" } as React.CSSProperties}>
                  <img
                    src={c.image}
                    srcSet={`${c.image.replace(/\.jpg$/, "-440.jpg")} 440w, ${c.image.replace(/\.jpg$/, "-640.jpg")} 640w`}
                    sizes="280px"
                    alt={`${c.title} campaign photo`}
                    width={880}
                    height={1184}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="border-b border-line"><Marquee items={[c.line, c.kicker, c.mark]} className="outline" /></div>

      <div className="wrap pt-14 sm:pt-20">
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Other collections">
          {collections.filter((x) => x.slug !== c.slug).map((x) => (
            <Link key={x.slug} href={`/collections/${x.slug}`} className="rounded-full border border-line px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-bg">
              {x.mark}
            </Link>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {items.map((p, i) => (
            <div key={p.id} className="reveal" style={{ "--d": `${(i % 4) * 70}ms` } as React.CSSProperties}>
              <ProductCard product={toCatalogProduct(p)} priority={i < 4} />
            </div>
          ))}
        </div>
        {items.length === 0 && <p className="text-muted">No pieces here yet. Check back soon.</p>}
      </div>
    </div>
  );
}
