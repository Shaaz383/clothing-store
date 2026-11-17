"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop-only custom cursor: a small dot plus a soft ring that trails behind.
 * Over anything with data-cursor="View" the ring grows and shows that word.
 * Hidden on touch screens and when the visitor prefers reduced motion.
 */
export default function CursorFollower() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = ring.current, d = dot.current, l = label.current;
    if (!fine || reduce || !r || !d || !l) return;

    let tx = -100, ty = -100, x = -100, y = -100, raf = 0, seen = false;
    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      r.style.transform = `translate(${x}px, ${y}px)`;
      // Stop once the ring has caught up. It starts again on the next mouse move, so an idle page does no work.
      raf = Math.abs(tx - x) < 0.3 && Math.abs(ty - y) < 0.3 ? 0 : requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      d.style.transform = `translate(${tx}px, ${ty}px)`;
      if (!raf) raf = requestAnimationFrame(tick);
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
        r.classList.add("on");
        d.classList.add("on");
      }
    };
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      const c = t?.closest<HTMLElement>("[data-cursor]");
      const hit = t?.closest("a, button, summary, input, select, textarea, label");
      r.classList.toggle("big", !!c);
      r.classList.toggle("small", !c && !!hit);
      l.textContent = c?.dataset.cursor ?? "";
    };
    const onLeave = () => {
      r.classList.remove("on");
      d.classList.remove("on");
      seen = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="cursor-ring">
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
