"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/**
 * A slider with no library. The browser's own scroll-snap does the work, so touch
 * swipe, trackpad and keyboard all work. On top of that:
 *  - Previous / Next buttons at every screen width (they switch off at either end)
 *  - drag with a mouse (desktop, and IDE or embedded previews where there is no touch)
 *  - Left / Right arrow keys when the slider is focused
 */
export default function Slider({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end })); // no re-render unless something changed
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  function go(dir: -1 | 1) {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return; // touch and pen use native scrolling
    const el = track.current;
    if (!el) return;
    drag.current = { down: true, moved: false, x: e.clientX, left: el.scrollLeft };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const el = track.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "true"; // turns snapping off while dragging, so it follows the mouse
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  }

  function endDrag() {
    const el = track.current;
    drag.current.down = false;
    if (el) delete el.dataset.dragging; // snapping comes back and settles on the nearest card
  }

  // A drag must not count as a click on the card underneath.
  function onClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  }

  const btn =
    "absolute top-[38%] z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-bg/90 text-base backdrop-blur transition-opacity hover:border-ink disabled:pointer-events-none disabled:opacity-0 sm:h-12 sm:w-12 sm:text-lg";

  return (
    <div className="relative">
      <div
        ref={track}
        onScroll={measure}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none sm:gap-6 md:cursor-grab ${className}`}
      >
        {children}
      </div>
      <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous" className={`${btn} left-2 sm:left-3`}>
        <span aria-hidden="true">←</span>
      </button>
      <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next" className={`${btn} right-2 sm:right-3`}>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
