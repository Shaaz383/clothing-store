import Link from "next/link";
import type { Collection } from "@/data/collections";
import { ArrowRightIcon } from "./Icons";
import ProductImage from "./ProductImage";

type Props = { c: Collection; img?: string; count: number; className?: string };

/**
 * Big tile for one collection. When the collection has a campaign photo it fills
 * the whole card, with a dark scrim so the kicker, name and arrow stay readable on
 * top of it. Collections with no photo keep the pale card with a product inside.
 * Server component.
 */
export default function CollectionCard({ c, img, count, className = "" }: Props) {
  if (c.image) {
    return (
      <Link
        href={`/collections/${c.slug}`}
        data-cursor="Explore"
        className={`group lift relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl bg-tint p-6 text-white sm:p-7 ${className}`}
        style={{ background: c.tint }}
      >
        <img
          src={c.image}
          srcSet={`${c.image.replace(/\.jpg$/, "-440.jpg")} 440w, ${c.image.replace(/\.jpg$/, "-640.jpg")} 640w`}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 80vw"
          alt=""
          width={880}
          height={1184}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-[1.04]"
        />
        {/* Scrim: keeps the text legible on any photo, light or dark. */}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

        <span className="relative text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85">{c.kicker}</span>
        <span className="relative flex items-end justify-between gap-4">
          <span>
            <span className="display block text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-none">{c.mark}</span>
            <span className="mt-1.5 block text-[13px] text-white/80">{count} pieces</span>
          </span>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#111] transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-accent group-hover:text-white">
            <ArrowRightIcon className="h-5 w-5" />
          </span>
        </span>
      </Link>
    );
  }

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
      <div className="zoom-img pointer-events-none absolute inset-x-6 bottom-[7rem] top-16 overflow-hidden rounded-2xl">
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
