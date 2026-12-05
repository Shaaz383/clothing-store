"use client";

import { useRef, useState, type ReactNode } from "react";
import { discountPercent, type Category, type Product } from "@/data/products";
import { site } from "@/data/site";
import { flyToCart } from "@/lib/fly";
import { formatPrice } from "@/lib/format";
import { productEnquiryLink } from "@/lib/whatsapp";
import { useCart } from "./CartProvider";
import { ChatIcon } from "./Icons";
import ProductImage from "./ProductImage";
import { ColorPicker, SizePicker } from "./SizePicker";
import WishButton from "./WishButton";

/**
 * Fit photos: one studio shot per category showing how a piece of that kind sits
 * on a model. The products API only photographs the garment on white, so this is
 * labelled a fit reference rather than a photo of this exact item.
 */
const FIT_PHOTO: Record<Category, string> = {
  Shirts: "/images/fit-shirts.jpg",
  "T-Shirts": "/images/fit-tshirts.jpg",
  Dresses: "/images/fit-dresses.jpg",
  "Party Wear": "/images/fit-party.jpg",
  Bags: "/images/fit-bags.jpg",
  Eyewear: "/images/fit-eyewear.jpg",
  Jewellery: "/images/fit-jewellery.jpg",
  Watches: "/images/fit-watches.jpg",
};

/** Reads inside the caption: "a shirt of this cut", "a pair of sunglasses of this cut". */
const FIT_LABEL: Record<Category, string> = {
  Shirts: "shirt",
  "T-Shirts": "t-shirt",
  Dresses: "dress",
  "Party Wear": "party outfit",
  Bags: "bag",
  Eyewear: "pair of sunglasses",
  Jewellery: "piece of jewellery",
  Watches: "watch",
};

/**
 * Product page body: photos or the fit reference, colourways with a live colour
 * preview, size, add to cart, save, ask on WhatsApp and fold-out details. Size
 * guide table is passed in from the server page as `sizeGuide`.
 */
export default function ProductDetail({ product: p, sizeGuide }: { product: Product; sizeGuide: ReactNode }) {
  const { add, cartButton, openCart } = useCart();
  const [view, setView] = useState(0);
  // Full-size photos (about 115 KB each) are only fetched once you open them.
  // Until then the small 300 px copy is shown, so a product page does not pull
  // three or four large images that may never be looked at.
  const [seen, setSeen] = useState<number[]>([0]);
  const pick = (i: number) => {
    setView(i);
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };
  const [color, setColor] = useState(p.colors[0].name);
  // The first swatch is the photo as it arrived. The other colours are shown by
  // tinting that same photo (a colour blend), so the shopper sees the exact cut
  // in every colour the piece comes in.
  const chosen = p.colors.find((c) => c.name === color) ?? p.colors[0];
  const tint = chosen === p.colors[0] ? null : chosen.hex;
  const [mode, setMode] = useState<"photos" | "model">("photos");
  const fitPhoto = FIT_PHOTO[p.category];
  const fitSize = p.sizes.length === 1 ? null : p.sizes.includes("M") ? "M" : p.sizes[0];
  const [size, setSize] = useState(p.sizes.length === 1 && !p.soldOut?.length ? p.sizes[0] : "");
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const off = discountPercent(p);
  const pics = p.images;
  const left = p.sizes.filter((s) => !p.soldOut?.includes(s)).length;

  function onAdd() {
    if (!size) {
      setError("Please select a size.");
      return;
    }
    add(p.id, size, color);
    if (addRef.current) flyToCart(addRef.current, cartButton.current);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-8 lg:gap-16">
      {/* Gallery */}
      <div className="md:col-span-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div role="tablist" aria-label="Product view" className="inline-flex rounded-full border border-line p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "photos"}
              onClick={() => setMode("photos")}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${mode === "photos" ? "bg-primary text-onprimary" : "text-muted hover:text-ink"}`}
            >
              Photos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "model"}
              onClick={() => setMode("model")}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${mode === "model" ? "bg-primary text-onprimary" : "text-muted hover:text-ink"}`}
            >
              On model
            </button>
          </div>
          <p className="text-[12px] tabular-nums text-muted">{mode === "model" ? "Fit reference" : `${view + 1} / ${pics.length}`}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-[88px_1fr]">
          <div className="order-2 flex gap-3 md:order-1 md:flex-col" role="group" aria-label="Pictures">
            {pics.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  pick(i);
                  setMode("photos");
                }}
                aria-pressed={mode === "photos" && view === i}
                aria-label={`Photo ${i + 1}`}
                className={`relative h-[88px] w-[70px] overflow-hidden rounded-xl ring-2 transition-shadow md:h-[110px] md:w-[88px] ${tint ? "bg-white" : "bg-tint"} ${mode === "photos" && view === i ? "ring-ink" : "ring-transparent hover:ring-line"}`}
              >
                <ProductImage src={src} alt="" thumb />
                {tint && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: tint, mixBlendMode: "hue", opacity: 1 }} />}
              </button>
            ))}
          </div>
          <div
            className={`relative order-1 aspect-[4/5] overflow-hidden rounded-2xl md:order-2 [@media(hover:hover)]:cursor-zoom-in ${tint ? "bg-white" : "bg-tint"}`}
            data-cursor={mode === "photos" ? "Zoom" : undefined}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
            }}
          >
            {mode === "model" ? (
              <div className="absolute inset-0">
                <img
                  src={fitPhoto}
                  alt={`${p.category} on a model, fit reference`}
                  width={880}
                  height={1184}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-4 pt-12 text-[12px] leading-relaxed text-white">
                  Fit reference — a {FIT_LABEL[p.category]} of this cut on a model{fitSize ? `, wearing size ${fitSize}` : ""}. The colour shown here is the model's, not your pick.
                </p>
              </div>
            ) : (
              pics.map((src, i) => (
                <div
                  key={src}
                  className={`absolute inset-0 p-4 transition-all duration-500 sm:p-6 [@media(hover:hover)]:hover:scale-[1.7] ${view === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  style={{ transformOrigin: "var(--zx, 50%) var(--zy, 50%)" }}
                >
                  <ProductImage
                    src={src}
                    alt={i === 0 ? p.name : `${p.name}, photo ${i + 1}`}
                    priority={i === 0}
                    thumb={!seen.includes(i)}
                  />
                  {tint && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: tint, mixBlendMode: "hue", opacity: 1 }} />}
                </div>
              ))
            )}
            {off > 0 && mode === "photos" && (
              <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-accent px-3 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-onaccent">
                {off}% off
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Buy box */}
      <div className="md:sticky md:top-[calc(4rem+1.5rem)] md:col-span-5 md:self-start">
        <p className="eyebrow">
          {p.category} · {p.gender}
          {p.rating ? <span className="ml-3 normal-case tracking-normal text-ink">★ {p.rating.toFixed(1)}{p.reviewCount ? ` (${p.reviewCount})` : ""}</span> : null}
        </p>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="display text-[clamp(1.75rem,3.4vw,2.5rem)]">{p.name}</h1>
          <WishButton id={p.id} name={p.name} className="shrink-0 border border-line" />
        </div>
        <p className="mt-4 text-xl tabular-nums">
          {formatPrice(p.price)}
          {p.mrp && p.mrp > p.price ? <s className="ml-3 text-[15px] font-light text-muted">{formatPrice(p.mrp)}</s> : null}
        </p>
        <p className="mt-1 text-[12px] text-muted">Inclusive of all taxes.</p>
        <div className="mt-7">
          <p className="eyebrow mb-2">Description</p>
          <p className="max-w-prose text-[15px] leading-relaxed text-muted">{p.description}</p>
        </div>

        <div className="mt-8">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <p className="eyebrow">
              Colour <span className="normal-case tracking-normal text-ink">· {color}</span>
            </p>
            <span className="text-[12px] text-muted">{p.colors.length} colours</span>
          </div>
          <ColorPicker colors={p.colors} value={color} onChange={setColor} />
          <p className="mt-3 text-[12px] leading-relaxed text-muted">Pick a colour to see this piece in it.</p>
        </div>

        <div className="mt-8">
          <p className="eyebrow mb-3">Size</p>
          <SizePicker product={p} value={size} onChange={(s) => { setSize(s); setError(""); }} invalid={!!error} />
          {error && (
            <p role="alert" className="mt-3 text-[13px] text-nonveg">
              {error}
            </p>
          )}
          {p.sizes.length > 2 && left > 0 && left <= 2 && !error && <p className="mt-3 text-[13px] text-accent">Only a few sizes left.</p>}
        </div>

        <div className="mt-8 grid gap-3">
          <button ref={addRef} type="button" onClick={onAdd} disabled={left === 0} className="btn btn-primary min-h-[56px] w-full disabled:opacity-40">
            {left === 0 ? "Sold out" : added ? "Added to cart" : "Add to cart"}
          </button>
          {added && (
            <button type="button" onClick={openCart} className="btn btn-outline w-full">
              View cart
            </button>
          )}
          <a href={productEnquiryLink(p, size, color)} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
            <ChatIcon className="h-[18px] w-[18px]" />
            Ask about this item
          </a>
        </div>

        <div className="mt-10 border-t border-line">
          <Fold title="Details" open>
            <ul className="list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-muted">
              {p.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Fold>
          <Fold title="Size guide">{sizeGuide}</Fold>
          <Fold title="Delivery and returns">
            <ul className="space-y-2 text-[14px] leading-relaxed text-muted">
              <li>Delivery {site.shopping.deliveryTime}. Free above {formatPrice(site.shopping.freeDeliveryAbove)}, otherwise {formatPrice(site.shopping.deliveryFee)}.</li>
              <li>Return or exchange within {site.shopping.returnDays} days. Items must be unworn with tags.</li>
              <li>Cash on delivery available.</li>
            </ul>
          </Fold>
        </div>
      </div>
    </div>
  );
}

function Fold({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between text-[13px] font-semibold uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="text-lg font-light transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}
