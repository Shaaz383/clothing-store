"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type CatalogProduct } from "@/data/products";
import { flyToCart } from "@/lib/fly";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { CloseIcon } from "./Icons";
import ProductImage from "./ProductImage";
import { ColorPicker, SizePicker } from "./SizePicker";

/**
 * Pick a size and colour without leaving the page.
 * Bottom sheet on phones, centred card on larger screens, portalled to <body>.
 */
export default function QuickAdd({ product, onClose }: { product: CatalogProduct; onClose: () => void }) {
  const { add, cartButton } = useCart();
  const [size, setSize] = useState(product.sizes.length === 1 && !product.soldOut?.length ? product.sizes[0] : "");
  const [color, setColor] = useState(product.colors[0].name);
  const [error, setError] = useState("");
  const addRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function onAdd() {
    if (!size) {
      setError("Please select a size.");
      return;
    }
    add(product.id, size, color);
    if (addRef.current) flyToCart(addRef.current, cartButton.current);
    onClose();
  }

  const sheet = (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div onClick={onClose} aria-hidden="true" className="absolute inset-0 bg-black/45" />
      <div role="dialog" aria-modal="true" aria-label={`Add ${product.name}`} className="relative flex max-h-[90dvh] w-full max-w-md flex-col overflow-y-auto rounded-t-lg border border-line bg-bg p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-lg sm:p-6">
        <div className="flex gap-4">
          <div className="relative h-24 w-[76px] shrink-0 overflow-hidden rounded-md bg-tint">
            <ProductImage src={product.images[0]} alt="" thumb />
          </div>
          <div className="min-w-0 flex-1 pr-8">
            <p className="text-[15px] font-medium leading-snug">{product.name}</p>
            <p className="mt-1 text-[15px] tabular-nums">{formatPrice(product.price)}</p>
            <Link href={`/product/${product.id}`} onClick={onClose} className="link-line mt-2 text-[11px] font-medium uppercase tracking-[0.18em]">
              View details
            </Link>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded hover:opacity-60">
            <CloseIcon />
          </button>
        </div>

        {product.colors.length > 1 && (
          <div className="mt-6">
            <p className="eyebrow mb-3">Colour: <span className="normal-case tracking-normal text-ink">{color}</span></p>
            <ColorPicker colors={product.colors} value={color} onChange={setColor} />
          </div>
        )}

        <div className="mt-6">
          <p className="eyebrow mb-3">Size</p>
          <SizePicker product={product} value={size} onChange={(s) => { setSize(s); setError(""); }} invalid={!!error} />
          {error && <p role="alert" className="mt-3 text-[13px] text-nonveg">{error}</p>}
        </div>

        <button ref={addRef} type="button" onClick={onAdd} className="btn btn-primary mt-8 w-full">
          Add to cart
        </button>
      </div>
    </div>
  );

  // Rendered on <body> rather than inside the card: a transformed ancestor (the
  // page fade, a lifted card) would otherwise become the containing block and
  // the sheet would open inside the grid instead of over the screen.
  return typeof document === "undefined" ? null : createPortal(sheet, document.body);
}
