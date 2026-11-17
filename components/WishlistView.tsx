"use client";

import Link from "next/link";
import { useCatalog } from "./CatalogProvider";
import ProductCard from "./ProductCard";
import { useWishlist } from "./WishlistProvider";

/** Grid of hearted products. Saved in this browser only. */
export default function WishlistView() {
  const { ids, ready } = useWishlist();
  const { byId: productById } = useCatalog();
  const items = ids.map((id) => productById[id]).filter(Boolean);

  if (!ready) return <div className="min-h-[40vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="border-t border-line pb-10 pt-12">
        <p className="display text-3xl">Nothing saved yet.</p>
        <p className="mt-3 max-w-sm text-muted">Tap the heart on any item to keep it here.</p>
        <Link href="/shop" className="btn btn-primary mt-8">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-10 border-t border-line pt-10 sm:gap-x-6 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
