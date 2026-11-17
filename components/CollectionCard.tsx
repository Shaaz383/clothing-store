import Link from "next/link";
import type { Collection } from "@/data/collections";
import { ArrowRightIcon } from "./Icons";
import ProductImage from "./ProductImage";

/** Big tile for one collection: pale colour, outlined name, a real product photo. Server component. */
export default function CollectionCard({ c, img, count, className = "" }: { c: Collection; img?: string; count: number; className?: string }) {
  return (
    <Link
      href={`/collections/${c.slug}`}
      data-cursor="Explore"
      className={`group lift relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl p-6 text-[#111] sm:p-7 ${className}`}
      style={{ background: c.tint }}
    >
      <span aria-hidden="true" className="outline-text display absolute -right-2 top-[18%] origin-top-right rotate-90 text-[clamp(4rem,9vw,7rem)] font-bold uppercase leading-none tracking-[-0.04em] opacity-25 transition-transform duration-700 group-hover:translate-x-3">
        {c.mark}
      </span>
      <div className="zoom-img pointer-events-none absolute inset-x-6 bottom-16 top-16">
        <ProductImage src={img} alt="" thumb />
      </div>
      <span className="relative text-[11px] font-semibold uppercase tracking-[0.2em] opacity-70">{c.kicker}</span>
      <span className="relative flex items-end justify-between gap-4">
        <span>
          <span className="display block text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-none">{c.mark}</span>
          <span className="mt-1.5 block text-[13px] opacity-70">{count} pieces</span>
        </span>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-[#111] text-white transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-accent">
          <ArrowRightIcon className="h-5 w-5" />
        </span>
      </span>
    </Link>
  );
}
