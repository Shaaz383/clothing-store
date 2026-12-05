"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { formatPrice } from "@/lib/format";
import { ArrowRightIcon } from "./Icons";
import Magnetic from "./Magnetic";
import ProductImage from "./ProductImage";

export type HeroPiece = { id: string; name: string; price: number; mrp?: number; img: string };
export type HeroSlideData = {
  slug: string;
  kicker: string;
  mark: string;
  line: string;
  blurb: string;
  tint: string;
  href: string;
  count: number;
  main: HeroPiece;
};

const SLIDE_MS = 6500;

/**
 * Home-page hero. One slide per collection. Everything is real products from the API.
 *  - the background colour cross-fades, the headline slides up line by line
 *  - the product photo sits in a white arch mount with one price card in its foot,
 *    and shifts a couple of pixels with the mouse (desktop only)
 *  - progress bars time the autoplay: they pause on hover / focus and drive the next slide
 *  - works with touch swipe, the arrow buttons, the dots and the Left / Right keys
 */
export default function HeroShowcase({ slides }: { slides: HeroSlideData[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  // Bring the NEXT slide's photo forward, and nothing more. Grabbing every
  // slide up front meant four to eight extra full-size photos (about 115 KB
  // each) on the first load; one slide ahead is still enough for a smooth
  // cross-fade and keeps the first paint clear.
  useEffect(() => {
    const next = slides[(i + 1) % n];
    if (!next || n < 2) return;
    const l = document.createElement("link");
    l.rel = "prefetch";
    l.as = "image";
    l.href = next.main.img;
    document.head.appendChild(l);
    return () => l.remove();
  }, [i, n, slides]);

  // Pause while the tab is hidden.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Mouse parallax: one rAF-throttled write of two CSS variables.
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, mx = 0, my = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", mx.toFixed(3));
      el.style.setProperty("--my", my.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
    setPaused(true);
  }
  function onTouchEnd(e: TouchEvent) {
    const s = touch.current;
    touch.current = null;
    setPaused(false);
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(t.clientY - s.y) * 1.2) go(i + (dx < 0 ? 1 : -1));
  }

  const s = slides[i];
  // The saving on the product that is on screen, not the best offer in the collection.
  const off = s.main.mrp && s.main.mrp > s.main.price ? Math.round(((s.main.mrp - s.main.price) / s.main.mrp) * 100) : 0;
  const par = (x: number, y = x) => ({ transform: `translate3d(calc(var(--mx, 0) * ${x}px), calc(var(--my, 0) * ${y}px), 0)` }) as CSSProperties;

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured collections"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => { touch.current = null; setPaused(false); }}
      className="relative isolate flex min-h-[100svh] touch-pan-y flex-col overflow-hidden text-[#111] outline-none"
    >
      {/* Cross-fading colour layers */}
      {slides.map((sl, k) => (
        <div key={sl.slug} aria-hidden="true" className="absolute inset-0 -z-20 transition-opacity duration-1000" style={{ background: sl.tint, opacity: k === i ? 1 : 0 }} />
      ))}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_72%_45%,rgb(255_255_255/0.55),transparent_70%)]" />

      {/* Giant outlined word behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[14%] -z-10 select-none overflow-hidden text-center" style={par(-26, -14)}>
        <span key={s.slug} className="word-in outline-text display block whitespace-nowrap text-[clamp(7rem,27vw,26rem)] font-bold uppercase leading-[0.85] tracking-[-0.05em] [--oc:rgba(17,17,17,0.16)]">
          {s.mark}
        </span>
      </div>

      <div className="wrap relative grid flex-1 grid-rows-[auto_minmax(0,1fr)] items-center gap-4 pb-[4.5rem] pt-[calc(4rem+0.25rem)] sm:gap-6 sm:pb-24 sm:pt-[calc(4rem+1rem)] lg:grid-cols-12 lg:grid-rows-1 lg:gap-10">
        {/* Text */}
        <div key={s.slug} aria-live="polite" className="relative z-10 lg:col-span-6">
          <p className="fade-up eyebrow !text-[#111]/70" style={{ "--d": "100ms" } as CSSProperties}>
            <span aria-hidden="true" className="mr-3 inline-block h-px w-10 translate-y-[-3px] bg-[#111]/60" />
            {s.kicker}
          </p>
          <h1 className="display mt-5 text-[clamp(3.1rem,9.5vw,8.2rem)] font-bold leading-[0.92] tracking-[-0.045em]">
            <span className="line-mask"><span style={{ "--d": "150ms" } as CSSProperties}>{s.mark}</span></span>
            <span className="line-mask"><span style={{ "--d": "290ms" } as CSSProperties} className="text-accent">Collection</span></span>
          </h1>
          <p className="fade-up mt-5 max-w-md text-[17px] font-medium leading-snug sm:text-xl" style={{ "--d": "520ms" } as CSSProperties}>{s.line}</p>
          <p className="fade-up mt-3 hidden max-w-md text-[14px] leading-relaxed text-[#111]/70 sm:block sm:text-[15px]" style={{ "--d": "620ms" } as CSSProperties}>{s.blurb}</p>
          <div className="fade-up mt-6 flex flex-wrap sm:mt-8 items-center gap-3" style={{ "--d": "740ms" } as CSSProperties}>
            <Magnetic>
              <Link href={s.href} data-cursor="Shop" className="btn btn-accent h-12 px-6 text-[14px] sm:h-14 sm:px-8 shadow-[0_18px_40px_-14px_rgb(226_58_24/0.8)]">
                Shop {s.mark}
                <ArrowRightIcon className="h-[18px] w-[18px]" />
              </Link>
            </Magnetic>
            <Link href="/collections" className="btn h-12 border border-[#111]/25 px-5 text-[14px] sm:h-14 sm:px-7 text-[#111] hover:bg-[#111] hover:text-white">
              All collections
            </Link>
          </div>
        </div>

        {/* Product stage */}
        {/* On phones the stage takes whatever height is left, so the slide controls
            always stay inside the first screen, even on a short phone. */}
        <div className="relative z-0 mx-auto h-full min-h-0 w-full max-w-[560px] lg:col-span-6 lg:h-[min(72svh,720px)] lg:max-w-none">
          <div key={s.slug} className="absolute inset-0">
            {/* Arch mount: white frame, photo inside, a foot left clear for the price card. */}
            <div className="hero-wipe absolute inset-y-0 left-1/2 w-[84%] max-w-[460px] -translate-x-1/2 rounded-b-[30px] rounded-t-[999px] bg-white p-2.5 pb-[4.75rem] shadow-[0_40px_90px_-56px_rgb(0_0_0/0.4)] sm:w-[76%] sm:p-4 sm:pb-[5.5rem]">
              <div className="hero-bg relative h-full w-full overflow-hidden rounded-b-[20px] rounded-t-[999px]" style={par(5, 3)}>
                <Link href={`/product/${s.main.id}`} data-cursor="View" aria-label={s.main.name} className="block h-full w-full">
                  <ProductImage src={s.main.img} alt={s.main.name} priority={i === 0} />
                </Link>
              </div>

              {/* One price card, inside the frame, instead of floating badges. */}
              <Link
                href={`/product/${s.main.id}`}
                data-cursor="View"
                className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-3 rounded-2xl bg-[#F4F1EC] py-2 pl-4 pr-2 text-[#111] transition-colors duration-300 hover:bg-[#EDE8DF] sm:inset-x-4 sm:bottom-4"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{s.main.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] tabular-nums text-[#111]/55">
                    <span className="font-semibold text-[#111]">{formatPrice(s.main.price)}</span>
                    {s.main.mrp ? <s className="text-[#111]/40">{formatPrice(s.main.mrp)}</s> : null}
                    {off > 0 ? (
                      <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">{off}% off</span>
                    ) : null}
                  </span>
                </span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#111] text-white sm:h-10 sm:w-10">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="wrap flex items-center gap-4 pb-6 sm:gap-6 sm:pb-8">
          <p className="display hidden w-16 text-[15px] tabular-nums sm:block" aria-hidden="true">
            0{i + 1}<span className="text-[#111]/40"> / 0{n}</span>
          </p>
          <ol className="flex flex-1 gap-2 sm:gap-3">
            {slides.map((sl, k) => (
              <li key={sl.slug} className="flex-1">
                <button type="button" onClick={() => go(k)} aria-label={`Show ${sl.mark} collection`} aria-current={k === i} className="group block w-full py-3 text-left">
                  <span className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] opacity-60 transition-opacity group-hover:opacity-100 sm:block">{sl.mark}</span>
                  <span className="progress-bar relative mt-1.5 block h-[3px] overflow-hidden rounded-full bg-black/15" style={{ "--dur": `${SLIDE_MS}ms` } as CSSProperties}>
                    {k < i && <i className="!bg-[#111]" />}
                    {k === i && (
                      <i
                        key={`${i}-bar`}
                        className="!bg-[#111]"
                        style={{
                          animation: `bar ${SLIDE_MS}ms linear both`,
                          animationPlayState: paused ? "paused" : "running",
                        }}
                        onAnimationEnd={() => go(i + 1)}
                      />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="grid h-11 w-11 place-items-center rounded-full border border-[#111]/25 transition-colors hover:bg-[#111] hover:text-white">
              <ArrowRightIcon className="h-[18px] w-[18px] rotate-180" />
            </button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="grid h-11 w-11 place-items-center rounded-full border border-[#111]/25 transition-colors hover:bg-[#111] hover:text-white">
              <ArrowRightIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
