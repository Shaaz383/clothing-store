"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { collections } from "@/data/collections";
import type { CatalogProduct } from "@/data/products";
import { ArrowRightIcon } from "./Icons";
import ProductCard from "./ProductCard";

const ALL = "all";

/** Home-page grid with collection tabs. The grid re-animates each time you switch tab. */
export default function CollectionTabs({ products }: { products: CatalogProduct[] }) {
  const [tab, setTab] = useState<string>(ALL);
  const tabs = [{ slug: ALL, label: "All" }, ...collections.map((c) => ({ slug: c.slug as string, label: c.mark }))];
  const list = useMemo(() => (tab === ALL ? products : products.filter((p) => p.collections.includes(tab as never))).slice(0, 8), [tab, products]);

  return (
    <div>
      <div role="tablist" aria-label="Collections" className="no-scrollbar -mx-1 flex gap-6 overflow-x-auto px-1 sm:gap-10">
        {tabs.map((t) => (
          <button
            key={t.slug}
            id={`tab-${t.slug}`}
            type="button"
            role="tab"
            aria-selected={tab === t.slug}
            aria-controls="tab-panel"
            onClick={() => setTab(t.slug)}
            className={`tab-underline h-12 shrink-0 text-[13px] font-semibold uppercase tracking-[0.16em] transition-colors ${tab === t.slug ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {list.map((p, i) => (
          <div key={`${tab}-${p.id}`} className="fade-up" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link href={tab === ALL ? "/shop" : `/collections/${tab}`} className="btn btn-primary h-14 px-9">
          {tab === ALL ? "Shop everything" : "See the whole collection"}
          <ArrowRightIcon className="h-[18px] w-[18px]" />
        </Link>
      </div>
    </div>
  );
}
