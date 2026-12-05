"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { categories, discountPercent, genders, inStock, slugify } from "@/data/products";
import { collections } from "@/data/collections";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { ChatIcon, SearchIcon } from "./Icons";
import { useCatalog } from "./CatalogProvider";
import ProductCard from "./ProductCard";

const ALL = "All";
type Sort = "new" | "low" | "high" | "off";

const SORTS: { value: Sort; label: string }[] = [
  { value: "new", label: "Recommended" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
  { value: "off", label: "Biggest discount" },
];

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

/**
 * The whole Shop page: gender tabs, category chips, size filter, search,
 * sort and a "Sale only" switch. Links like /shop#women open on that tab,
 * and /shop#jeans opens on that category.
 */
export default function ShopBrowser() {
  const { products } = useCatalog();
  const [col, setCol] = useState<string>(ALL);
  const [gender, setGender] = useState<string>(ALL);
  const [cat, setCat] = useState<string>(ALL);
  const [sizes, setSizes] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [sale, setSale] = useState(false);
  const chipsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.replace("#", "");
      const g = genders.find((x) => slugify(x) === h);
      const c = categories.find((x) => slugify(x) === h);
      const k = collections.find((x) => x.slug === h);
      if (g) {
        setGender(g);
        setCat(ALL);
      } else if (c) {
        setGender(ALL);
        setCat(c);
      } else if (k) {
        setCol(k.slug);
      } else if (h === "sale") {
        setSale(true);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  // Only offer categories that exist for the chosen gender.
  const cats = useMemo(
    () => categories.filter((c) => products.some((p) => p.category === c && (gender === ALL || p.gender === gender))),
    [gender, products],
  );

  function pickGender(g: string) {
    setGender(g);
    setCat(ALL);
    history.replaceState(null, "", g === ALL ? window.location.pathname : `#${slugify(g)}`);
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = products.filter(
      (p) =>
        (gender === ALL || p.gender === gender) &&
        (cat === ALL || p.category === cat) &&
        (col === ALL || p.collections.includes(col as never)) &&
        (!sale || discountPercent(p) > 0) &&
        (sizes.length === 0 || sizes.some((s) => p.sizes.includes(s) && !p.soldOut?.includes(s))) &&
        (!term || `${p.name} ${p.category} ${p.gender} ${p.colors.map((c) => c.name).join(" ")}`.toLowerCase().includes(term)),
    );
    if (sort === "low") out = [...out].sort((a, b) => a.price - b.price);
    if (sort === "high") out = [...out].sort((a, b) => b.price - a.price);
    if (sort === "off") out = [...out].sort((a, b) => discountPercent(b) - discountPercent(a));
    return [...out].sort((a, b) => Number(!inStock(a)) - Number(!inStock(b)));
  }, [products, q, gender, cat, col, sizes, sort, sale]);

  const toggleSize = (s: string) => setSizes((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  const filtered = col !== ALL || gender !== ALL || cat !== ALL || sizes.length > 0 || sale || q.trim() !== "";

  function reset() {
    setCol(ALL);
    setGender(ALL);
    setCat(ALL);
    setSizes([]);
    setSale(false);
    setQ("");
    history.replaceState(null, "", window.location.pathname);
  }

  return (
    <div>
      <div className="border-b border-line bg-bg">
        <div className="wrap">
          {/* Collections */}
          <div role="group" aria-label="Collection" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pt-3">
            {[{ slug: ALL, title: "All" }, ...collections].map((c) => {
              const on = c.slug === col;
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCol(c.slug)}
                  className={`h-10 shrink-0 rounded-full border px-4 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors sm:h-9 ${on ? "border-accent bg-accent text-onaccent" : "border-line hover:border-ink"}`}
                >
                  {c.slug === ALL ? "All collections" : c.title.replace(" Collection", "")}
                </button>
              );
            })}
          </div>

          {/* Gender tabs */}
          <div role="group" aria-label="Shop for" className="flex gap-8">
            {[ALL, ...genders].map((g) => {
              const on = g === gender;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickGender(g)}
                  className={`relative h-12 text-[13px] font-medium uppercase tracking-[0.18em] transition-colors ${on ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {g}
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pb-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
            <div className="relative flex-1">
              <label htmlFor="shop-search" className="sr-only">Search clothes</label>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
              <input
                id="shop-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search shirts, dresses, jeans..."
                autoComplete="off"
                className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] font-normal placeholder:text-muted/70 focus:border-ink"
              />
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="shop-sort" className="sr-only">Sort by</label>
              <select id="shop-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-3 text-[13px] font-normal sm:flex-none">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <button type="button" role="switch" aria-checked={sale} onClick={() => setSale((v) => !v)} className="flex h-11 shrink-0 items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.14em]">
                <span aria-hidden="true" className={`relative h-[18px] w-8 rounded-full border transition-colors ${sale ? "border-primary bg-primary" : "border-line bg-surface"}`}>
                  <span className={`absolute top-[2px] h-3 w-3 rounded-full transition-transform ${sale ? "translate-x-[16px] bg-onprimary" : "translate-x-[2px] bg-muted"}`} />
                </span>
                Sale
              </button>
            </div>
          </div>

          <div ref={chipsRef} role="group" aria-label="Categories" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pb-1">
            {[ALL, ...cats].map((c) => {
              const on = c === cat;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCat(c)}
                  className={`relative h-11 shrink-0 px-3 text-[12px] font-medium uppercase tracking-[0.14em] transition-colors ${on ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {c}
                  <span aria-hidden="true" className={`absolute inset-x-3 bottom-1 h-px bg-ink transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="wrap pt-6 sm:pt-8">
        <div role="group" aria-label="Filter by size" className="flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-1">Size</span>
          {ALL_SIZES.map((s) => {
            const on = sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSize(s)}
                className={`h-10 min-w-[44px] rounded-full border px-3 text-[12px] font-medium transition-colors sm:h-9 ${on ? "border-primary bg-primary text-onprimary" : "border-line hover:border-ink"}`}
              >
                {s}
              </button>
            );
          })}
          {filtered && (
            <button type="button" onClick={reset} className="ml-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted underline-offset-4 hover:text-ink hover:underline">
              Clear all
            </button>
          )}
        </div>

        <p className="mt-6 text-[13px] text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? "item" : "items"}
          {gender !== ALL ? ` for ${gender.toLowerCase()}` : ""}
          {cat !== ALL ? ` in ${cat}` : ""}{col !== ALL ? ` · ${collections.find((c) => c.slug === col)?.title}` : ""}
          {q.trim() ? ` for “${q.trim()}”` : ""}
        </p>

        {list.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {list.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-6 border-t border-line pt-12">
            <p className="display text-3xl">Nothing found.</p>
            <p className="mt-3 max-w-sm text-muted">Try fewer filters, or message us. We may have it in the store.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={reset} className="btn btn-outline">Clear all filters</button>
              <a href={whatsappLink(`Hello ${site.name}! Do you have ${q.trim() || "this item"}?`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                <ChatIcon className="h-[18px] w-[18px]" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
