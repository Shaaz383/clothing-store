"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon } from "./Icons";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/collections", label: "Collections" },
  { href: "/shop", label: "Shop" },
  { href: "/shop#men", label: "Men" },
  { href: "/shop#women", label: "Women" },
  { href: "/contact", label: "Contact" },
];

/** Heart icon linking to saved items, with a count badge. */
function WishlistLink() {
  const { ready, ids } = useWishlist();
  const n = ready ? ids.length : 0;
  return (
    <Link
      href="/wishlist"
      aria-label={n ? `Saved items, ${n}` : "Saved items"}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded transition-opacity hover:opacity-70"
    >
      <HeartIcon />
      {n > 0 && (
        <span className="absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none tabular-nums text-white">
          {n}
        </span>
      )}
    </Link>
  );
}

/** Cart icon with a count badge. The "fly to cart" dot lands on this button. */
function CartButton() {
  const { ready, count, openCart, cartButton } = useCart();
  const n = ready ? count : 0;
  return (
    <button
      ref={cartButton}
      type="button"
      onClick={openCart}
      aria-label={n ? `Open cart, ${n} ${n === 1 ? "item" : "items"}` : "Open cart"}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded transition-opacity hover:opacity-70"
    >
      <CartIcon />
      {n > 0 && (
        <span
          key={n}
          className="anim-bump absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none tabular-nums text-white"
        >
          {n}
        </span>
      )}
    </button>
  );
}

/**
 * Fixed navbar. Transparent over the Home hero, solid everywhere else and
 * after you scroll. Fixed height (h-16), so nothing shifts.
 */
export default function Header({ name, whatsappHref }: { name: string; whatsappHref: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const opener = menuButton.current;
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : href.includes("#") ? false : pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[calc(4rem+env(safe-area-inset-top))] border-b pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
          overHero ? "border-transparent bg-transparent text-[#111]" : "border-line bg-bg text-ink sm:bg-bg/90 sm:backdrop-blur-md"
        }`}
      >
        <div className="wrap flex h-full items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em] sm:text-base"
            aria-label={`${name}, home`}
          >
            <Logo />
          </Link>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-6 lg:gap-8">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      data-cursor={undefined} className={`relative inline-block py-2 text-[12px] font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-70 ${
                        isActive(l.href)
                          ? "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-accent"
                          : ""
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <ThemeToggle className="md:ml-4" />
            <WishlistLink />
            <CartButton />

            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded md:hidden"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu: backdrop + slide-in panel (transform/opacity only) */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[55] bg-black/40 transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        style={{
          visibility: open ? "visible" : "hidden",
          paddingTop: "env(safe-area-inset-top)",
          transition: `transform 350ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s linear ${open ? "0s" : "350ms"}`,
        }}
        className={`fixed inset-y-0 right-0 z-[60] flex w-[84%] max-w-sm flex-col border-l border-line bg-bg text-ink md:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-header items-center justify-between px-5">
          <span className="eyebrow">Menu</span>
          <button
            ref={closeButton}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded"
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Mobile" className="px-5 pt-6">
          <ul>
            {links.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`flex min-h-[64px] items-center text-2xl tracking-[-0.02em] ${
                    isActive(l.href) ? "font-medium" : "font-light"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto px-5 pb-8">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
            WhatsApp Us
          </a>
        </div>
      </div>
    </>
  );
}
