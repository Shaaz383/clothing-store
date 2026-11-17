import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/data/products";
import ProductImage from "./ProductImage";

/** Dark editorial section: three tall, staggered picks. Hover lifts a card and reveals the price. Server component. */
export default function Lookbook({ picks }: { picks: Product[] }) {
  return (
    <section aria-labelledby="look-title" className="relative mt-24 overflow-hidden bg-[#0E0E0E] py-24 text-white sm:mt-32 sm:py-32">
      <div aria-hidden="true" className="outline-text display pointer-events-none absolute -left-4 top-6 select-none text-[clamp(6rem,22vw,20rem)] font-bold uppercase leading-none tracking-[-0.05em] [--oc:rgba(255,255,255,0.16)]">
        Lookbook
      </div>
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <p className="eyebrow !text-white/60">The edit</p>
          <h2 id="look-title" className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-bold">Pieces we cannot stop wearing.</h2>
          <p className="mt-6 max-w-sm leading-relaxed text-white/65">Our top rated looks this season. Real photos, real prices, ready to ship.</p>
          <Link href="/shop" className="btn btn-accent mt-9 h-14 px-9" data-cursor="Shop">Shop the edit</Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-6 lg:col-span-8">
          {picks.slice(0, 3).map((p, i) => (
            <Link
              key={p.id}
              href={`/product/${p.id}`}
              data-cursor="View"
              className={`reveal group relative block aspect-[3/5] overflow-hidden rounded-[999px] bg-tint transition-transform duration-700 [@media(hover:hover)]:hover:-translate-y-3 ${i === 1 ? "mt-10 sm:mt-16" : i === 2 ? "mt-4 sm:mt-6" : ""}`}
              style={{ "--d": `${i * 120}ms` } as React.CSSProperties}
            >
              <span className="zoom-img absolute inset-0 block px-2 pb-10 pt-8 sm:px-4">
                <ProductImage src={p.images[0]} alt={p.name} thumb />
              </span>
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-[#111]/90 px-2 py-3 text-center text-[11px] leading-tight transition-transform duration-500 group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:text-[13px]">
                <b className="block truncate font-semibold">{p.name}</b>
                <span className="tabular-nums text-white/70">{formatPrice(p.price)}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
