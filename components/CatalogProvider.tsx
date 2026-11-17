"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CatalogProduct } from "@/data/products";

type CatalogContext = {
  products: CatalogProduct[];
  byId: Record<string, CatalogProduct>;
};

const Ctx = createContext<CatalogContext | null>(null);

/**
 * Hands the shoes fetched from the API (in app/layout.tsx) to the client-side parts
 * of the site: shop filters, cart and saved items.
 */
export default function CatalogProvider({ products, children }: { products: CatalogProduct[]; children: ReactNode }) {
  const value = useMemo<CatalogContext>(() => ({ products, byId: Object.fromEntries(products.map((p) => [p.id, p])) }), [products]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return ctx;
}
