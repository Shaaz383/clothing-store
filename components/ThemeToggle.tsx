"use client";

import { MoonIcon, SunIcon } from "./Icons";

/**
 * Dark / light switch.
 *
 * It holds no React state on purpose: the <html> class is the single source
 * of truth (set before first paint by the inline script in layout.tsx), and
 * the right icon is picked by CSS. That means no flicker and no mismatch.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* private mode: the choice just won't be remembered */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      className={`inline-flex h-11 w-11 items-center justify-center rounded transition-opacity hover:opacity-70 ${className}`}
    >
      <MoonIcon className="icon-moon" />
      <SunIcon className="icon-sun" />
    </button>
  );
}
