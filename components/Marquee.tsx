"use client";

import { useEffect, useRef } from "react";

/**
 * Endless scrolling text strip. Pure CSS, with one small observer that pauses
 * the animation while the strip is off screen — a phone should not repaint a
 * giant moving word for a section it has already scrolled past.
 */
export default function Marquee({ items, reverse = false, className = "" }: { items: string[]; reverse?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const row = [...items, ...items];

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.paused = entry.isIntersecting ? "false" : "true";
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={`marquee ${className}`} aria-hidden="true">
      <div className={`marquee-track ${reverse ? "marquee-rev" : ""}`}>
        {row.map((t, i) => (
          <span key={i} className="marquee-item">
            {t}
            <i className="marquee-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
