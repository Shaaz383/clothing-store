import Link from "next/link";
import CollectionCard from "@/components/CollectionCard";
import CollectionTabs from "@/components/CollectionTabs";
import Counter from "@/components/Counter";
import HeroShowcase, { type HeroPiece, type HeroSlideData } from "@/components/HeroShowcase";
import { ArrowRightIcon } from "@/components/Icons";
import Lookbook from "@/components/Lookbook";
import Magnetic from "@/components/Magnetic";
import Marquee from "@/components/Marquee";
import ProductCard from "@/components/ProductCard";
import Slider from "@/components/Slider";
import { collections, inCollection } from "@/data/collections";
import { ACCESSORY_CATEGORIES, discountPercent, toCatalogProduct, type Product } from "@/data/products";
import { site } from "@/data/site";
import { getCatalog } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({ path: "/" });
export const dynamic = "force-static";

const delay = (i: number) => ({ "--d": `${i * 80}ms` }) as React.CSSProperties;
const piece = (p: Product): HeroPiece => ({ id: p.id, name: p.name, price: p.price, mrp: p.mrp, img: p.images[0] });

export default async function HomePage() {
  const all = await getCatalog();
  // Build the trimmed, browser-facing product list once and reuse the same object
  // for every card. React then stores each one a single time instead of writing
  // the same product into the page twice (the sale row and the trending grid).
  const slimById = new Map(all.map((p) => [p.id, toCatalogProduct(p)]));
  const slim = (p: Product) => slimById.get(p.id)!;
  const clothes = all.filter((p) => !ACCESSORY_CATEGORIES.includes(p.category));
  const byRating = (a: Product, b: Product) => (b.rating ?? 0) - (a.rating ?? 0);

  // One hero slide per collection that has real clothes in it.
  const slides = (["winter", "summer", "party", "casual"] as const)
    .map((slug): HeroSlideData | null => {
      const c = collections.find((x) => x.slug === slug)!;
      const items = inCollection(clothes, slug).sort(byRating);
      const inColl = inCollection(all, slug);
      if (items.length === 0) return null;
      return {
        slug,
        kicker: c.kicker,
        mark: c.mark,
        line: c.line,
        blurb: c.blurb,
        tint: c.tint,
        href: `/collections/${slug}`,
        count: inColl.length,
        off: Math.max(0, ...inColl.map(discountPercent)),
        main: piece(items[0]),
        second: items[1] ? piece(items[1]) : undefined,
      };
    })
    .filter((s): s is HeroSlideData => !!s);

  const sale = [...all].filter((p) => discountPercent(p) > 0).sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 4);
  const trending = [...clothes].sort(byRating);
  const lookbook = trending.slice(0, 3);

  return (
    <>
      {slides.length > 0 && <HeroShowcase slides={slides} />}

      <div className="border-b border-line bg-bg py-1 text-ink">
        <Marquee items={[...site.marquee]} className="outline" />
      </div>

      {/* Collections slider */}
      <section aria-labelledby="col-title" className="wrap pt-24 sm:pt-32">
        <div className="reveal flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Shop by collection</p>
            <h2 id="col-title" className="display mt-5 text-[clamp(2rem,4.6vw,3.6rem)] font-bold">Find your season.</h2>
          </div>
          <Link href="/collections" className="link-line hidden text-[12px] font-semibold uppercase tracking-[0.18em] sm:inline-block">All collections</Link>
        </div>
        <div className="reveal mt-10 sm:mt-14" style={delay(1)}>
          <Slider label="Collections">
            {collections.map((c) => {
              const items = inCollection(all, c.slug).sort(byRating);
              return (
                <div key={c.slug} className="w-[74%] shrink-0 snap-start sm:w-[44%] lg:w-[31%]">
                  <CollectionCard c={c} img={items[0]?.images[0]} count={items.length} />
                </div>
              );
            })}
          </Slider>
        </div>
      </section>

      {/* Tabbed products */}
      <section aria-labelledby="trend-title" className="wrap pt-24 sm:pt-32">
        <div className="reveal">
          <p className="eyebrow">Trending now</p>
          <h2 id="trend-title" className="display mt-5 text-[clamp(2rem,4.6vw,3.6rem)] font-bold">Fresh from every collection.</h2>
        </div>
        <div className="reveal mt-8" style={delay(1)}>
          <CollectionTabs
            products={(trending.length ? [...trending, ...all.filter((p) => !trending.includes(p))] : all).map(slim)}
          />
        </div>
      </section>

      {lookbook.length === 3 && <Lookbook picks={lookbook} />}

      {/* Numbers */}
      <section aria-label="Our store in numbers" className="wrap pt-24 sm:pt-32">
        <ul className="grid grid-cols-2 gap-y-10 border-y border-line py-12 lg:grid-cols-4">
          {site.stats.map((s, i) => (
            <li key={s.label} className="reveal text-center" style={delay(i)}>
              <p className="display text-[clamp(2.6rem,6vw,4.4rem)] font-bold leading-none">
                <Counter to={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">{s.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Sale */}
      {sale.length > 0 && (
        <section aria-labelledby="sale-title" className="wrap pt-24 sm:pt-32">
          <div className="reveal relative overflow-hidden rounded-3xl bg-accent p-7 text-onaccent sm:p-12">
            <span aria-hidden="true" className="outline-text display pointer-events-none absolute -right-4 -top-6 select-none text-[clamp(7rem,20vw,16rem)] font-bold leading-none [--oc:rgba(255,255,255,0.4)]">SALE</span>
            <p className="eyebrow !text-onaccent/80">Limited time</p>
            <h2 id="sale-title" className="display relative mt-4 max-w-xl text-[clamp(2.2rem,5vw,4rem)] font-bold">End of season offers.</h2>
            <p className="relative mt-4 max-w-md text-onaccent/85">Up to {Math.max(...sale.map(discountPercent))}% off on selected pieces. While stock lasts.</p>
            <Magnetic className="mt-8">
              <Link href="/shop#sale" data-cursor="Shop" className="btn btn-light h-14 px-8">
                Shop the sale
                <ArrowRightIcon className="h-[18px] w-[18px]" />
              </Link>
            </Magnetic>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {sale.map((p, i) => (
              <div key={p.id} className="reveal" style={delay(i)}>
                <ProductCard product={slim(p)} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Perks */}
      <section aria-label="Why shop with us" className="wrap pt-24 sm:pt-32">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.perks.map((p, i) => (
            <li key={p.title} className="reveal lift rounded-2xl border border-line bg-surface p-6" style={delay(i)}>
              <span aria-hidden="true" className="mb-4 block h-2 w-8 rounded-full bg-accent" />
              <h3 className="text-[16px]">{p.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section aria-labelledby="cta-title" className="pt-24 sm:pt-32">
        <div className="overflow-hidden border-t border-line py-6">
          <Marquee items={["Dress different", "New season", "Wear it loud"]} reverse />
        </div>
        <div className="wrap reveal grid gap-8 py-14 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h2 id="cta-title" className="display text-[clamp(2.2rem,6vw,4.6rem)] font-bold">Find your next favourite outfit.</h2>
            <p className="mt-5 max-w-md text-muted">Free delivery above {"₹"}{site.shopping.freeDeliveryAbove.toLocaleString("en-IN")}. Easy returns within {site.shopping.returnDays} days.</p>
          </div>
          <div className="md:col-span-4 md:justify-self-end">
            <Magnetic>
              <Link href="/shop" data-cursor="Shop" className="btn btn-accent h-16 px-10 text-[15px]">
                Shop all
                <ArrowRightIcon className="h-[18px] w-[18px]" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}
