"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One shared IntersectionObserver for the whole site.
 *
 * Any element with the `reveal` class fades up once when it scrolls into
 * view. Sections stay server-rendered; only this tiny component is client JS.
 * Add `style={{ "--d": "120ms" }}` to an element to stagger it.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>(".reveal:not(.in)");

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    items.forEach((el) => io.observe(el));

    // Safety net: anything already on screen after a moment must be visible, even if the observer failed.
    const rescue = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0 && r.left < window.innerWidth && r.right > 0) el.classList.add("in");
      });
    }, 1200);

    return () => {
      window.clearTimeout(rescue);
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
