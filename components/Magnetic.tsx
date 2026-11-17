"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** Wraps a button so it is gently pulled towards the mouse when it gets close. */
export default function Magnetic({ children, className = "", strength = 0.3 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  function move(e: PointerEvent<HTMLSpanElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${(dx * strength).toFixed(1)}px, ${(dy * strength).toFixed(1)}px)`;
  }
  function leave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={leave} className={`magnetic inline-block ${className}`}>
      {children}
    </span>
  );
}
