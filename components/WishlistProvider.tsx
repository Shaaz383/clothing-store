"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalog } from "./CatalogProvider";

type WishlistContext = {
  ready: boolean;
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
};

const Ctx = createContext<WishlistContext | null>(null);
const KEY = "clothing-wishlist-v1";

/** Saved items ("hearts"). Stored in the visitor's browser, no account needed. */
export default function WishlistProvider({ children }: { children: ReactNode }) {
  const { byId: productById } = useCatalog();
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
      setIds(saved.filter((id) => productById[id]));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, [productById]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids, ready]);

  const toggle = useCallback((id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])), []);
  const value = useMemo<WishlistContext>(() => ({ ready, ids, has: (id) => ids.includes(id), toggle }), [ready, ids, toggle]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlist(): WishlistContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
