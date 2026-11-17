"use client";

import Link from "next/link";
import { useState } from "react";
import { discountPercent, inStock, type CatalogProduct } from "@/data/products";
import { formatPrice } from "@/lib/format";
import ProductImage from "./ProductImage";
import QuickAdd from "./QuickAdd";
import WishButton from "./WishButton";

type Props = {
  product: CatalogProduct;
  /** true only for the first row (above the fold) */
  priority?: boolean;
  className?: string;
};

/**
 * One product: real photo (the second photo fades in on hover), badges, heart,
 * rating, price, and a "Quick add" bar that slides up on hover (always visible on touch screens).
 */
export default function ProductCard({ product: p, priority = false, className = "" }: Props) {
  const [quick, setQuick] = useState(false);
  // The second photo is only fetched once a mouse actually hovers the card, so a
  // grid of 30 pieces does not download the hover pictures nobody will look at.
  const [hover, setHover] = useState(false);
  const off = discountPercent(p);
  const sold = !inStock(p);
  const second = p.images[1];

  return (
    <article className={`group flex flex-col ${className}`} data-gender={p.gender} data-category={p.category}>
      <div className="lift relative aspect-[4/5] overflow-hidden rounded-2xl bg-tint">
        <Link
          href={`/product/${p.id}`}
          aria-label={p.name}
          data-cursor="View"
          className="zoom-img absolute inset-0 block"
          onPointerEnter={(e) => {
            if (second && e.pointerType === "mouse") setHover(true);
          }}
        >
          <div className={`absolute inset-0 p-3 transition-opacity duration-500 sm:p-4 ${sold ? "opacity-50 grayscale" : ""} ${second ? "[@media(hover:hover)]:group-hover:opacity-0" : ""}`}>
            <ProductImage src={p.images[0]} alt={p.name} priority={priority} thumb />
          </div>
          {second && (
            <div className="absolute inset-0 p-3 opacity-0 transition-opacity duration-500 sm:p-4 [@media(hover:hover)]:group-hover:opacity-100">
              {hover && <ProductImage src={second} alt="" />}
            </div>
          )}
        </Link>
        {off > 0 && !sold && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-onaccent">
            {off}% off
          </span>
        )}
        {p.tag && !sold && off === 0 && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#111] px-2.5 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-white">
            {p.tag}
          </span>
        )}
        {sold && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.1em] text-[#555]">
            Sold out
          </span>
        )}
        <WishButton id={p.id} name={p.name} className="absolute right-3 top-3 !bg-white/90 !text-[#111] data-[on=true]:!text-accent" />

        <div className="absolute inset-x-3 bottom-3 transition-all duration-500 [@media(hover:hover)]:translate-y-[130%] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100">
          <button
            type="button"
            disabled={sold}
            onClick={() => setQuick(true)}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#111] text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:bg-white disabled:text-[#777]"
          >
            {sold ? "Sold out" : "Quick add"}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
          {p.category}
          {p.rating ? <span className="ml-2 normal-case tracking-normal text-ink">★ {p.rating.toFixed(1)}</span> : null}
        </p>
        <h3 className="mt-1.5 text-[14px] font-semibold leading-snug sm:text-[15px]">
          <Link href={`/product/${p.id}`} className="hover:text-accent">
            {p.name}
          </Link>
        </h3>
        <p className="mt-2 text-[15px] font-medium tabular-nums">
          {formatPrice(p.price)}
          {p.mrp && p.mrp > p.price ? <s className="ml-2 text-[12px] font-normal text-muted">{formatPrice(p.mrp)}</s> : null}
        </p>
      </div>

      {quick && <QuickAdd product={p} onClose={() => setQuick(false)} />}
    </article>
  );
}
