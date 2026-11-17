"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import type { CatalogProduct } from "@/data/products";
import { useCatalog } from "./CatalogProvider";
import { computeTotals, couponValue, findCoupon, type Coupon, type Mode, type Totals } from "@/lib/pricing";

/** Cart lines are keyed by product + size + colour, e.g. "m-tee-1|M|Black". */
type Lines = Record<string, number>;
export type CartLine = { key: string; item: CatalogProduct; size: string; color: string; qty: number };

type CartContext = {
  /** true once the saved cart has been read from the browser */
  ready: boolean;
  lines: CartLine[];
  count: number;
  totals: Totals;
  mode: Mode;
  setMode: (m: Mode) => void;
  coupon: Coupon | undefined;
  /** Returns an error message, or "" when the code was applied. */
  applyCoupon: (code: string) => string;
  removeCoupon: () => void;
  /** Add one of this product in this size and colour. */
  add: (id: string, size: string, color: string) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  everOpened: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** The header cart button. The fly-to-cart animation lands here. */
  cartButton: MutableRefObject<HTMLButtonElement | null>;
};

const Ctx = createContext<CartContext | null>(null);
const STORAGE_KEY = "clothing-cart-v1";
export const lineKey = (id: string, size: string, color: string) => `${id}|${size}|${color}`;

/**
 * Cart state for the whole site. Client-side only: the cart lives in the
 * visitor's browser (and is remembered between visits). No server needed.
 */
export default function CartProvider({ children }: { children: ReactNode }) {
  const { byId: productById } = useCatalog();
  const [raw, setRaw] = useState<Lines>({});
  const [mode, setModeState] = useState<Mode>("delivery");
  const [couponCode, setCouponCode] = useState("");
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const cartButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as { lines?: Lines; mode?: Mode; coupon?: string };
      const clean: Lines = {};
      for (const [key, q] of Object.entries(saved.lines ?? {})) {
        const [id, size, color] = key.split("|");
        const p = productById[id];
        if (p && p.sizes.includes(size) && !p.soldOut?.includes(size) && p.colors.some((c) => c.name === color) && Number.isInteger(q) && q > 0) {
          clean[key] = Math.min(q, 10);
        }
      }
      setRaw(clean);
      if (saved.mode === "pickup") setModeState("pickup");
      if (saved.coupon && findCoupon(saved.coupon)) setCouponCode(saved.coupon);
    } catch {
      /* private mode or bad data: start with an empty cart */
    }
    setReady(true);
  }, [productById]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines: raw, mode, coupon: couponCode }));
    } catch {
      /* ignore */
    }
  }, [raw, mode, couponCode, ready]);

  const add = useCallback((id: string, size: string, color: string) => {
    const key = lineKey(id, size, color);
    setRaw((r) => ({ ...r, [key]: Math.min((r[key] ?? 0) + 1, 10) }));
  }, []);
  const inc = useCallback((key: string) => setRaw((r) => ({ ...r, [key]: Math.min((r[key] ?? 0) + 1, 10) })), []);
  const dec = useCallback((key: string) => {
    setRaw((r) => {
      const next = { ...r };
      if ((next[key] ?? 0) <= 1) delete next[key];
      else next[key] -= 1;
      return next;
    });
  }, []);
  const remove = useCallback((key: string) => {
    setRaw((r) => {
      const next = { ...r };
      delete next[key];
      return next;
    });
  }, []);
  const clear = useCallback(() => {
    setRaw({});
    setCouponCode("");
  }, []);
  const openCart = useCallback(() => {
    setEverOpened(true);
    setOpen(true);
  }, []);
  const closeCart = useCallback(() => setOpen(false), []);
  const setMode = useCallback((m: Mode) => setModeState(m), []);
  const removeCoupon = useCallback(() => setCouponCode(""), []);

  const value = useMemo<CartContext>(() => {
    const lines: CartLine[] = Object.entries(raw)
      .map(([key, qty]) => {
        const [id, size, color] = key.split("|");
        return { key, item: productById[id], size, color, qty };
      })
      .filter((l) => l.item);
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.qty * l.item.price, 0);
    const mrpTotal = lines.reduce((n, l) => n + l.qty * (l.item.mrp ?? l.item.price), 0);
    const coupon = findCoupon(couponCode);
    const totals = computeTotals(subtotal, mrpTotal, mode, coupon);

    const applyCoupon = (code: string): string => {
      const c = findCoupon(code);
      if (!code.trim()) return "Enter a coupon code.";
      if (!c) return "This code is not valid.";
      if (subtotal < c.minSubtotal) return `Add items worth ₹${c.minSubtotal - subtotal} more to use ${c.code}.`;
      if (couponValue(c, subtotal) <= 0) return "This code cannot be used on your cart.";
      setCouponCode(c.code);
      return "";
    };

    return { ready, lines, count, totals, mode, setMode, coupon, applyCoupon, removeCoupon, add, inc, dec, remove, clear, open, everOpened, openCart, closeCart, cartButton };
  }, [productById, raw, mode, couponCode, ready, open, everOpened, add, inc, dec, remove, clear, openCart, closeCart, setMode, removeCoupon]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
