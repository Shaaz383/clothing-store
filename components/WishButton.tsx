"use client";

import { HeartIcon } from "./Icons";
import { useWishlist } from "./WishlistProvider";

/** Heart button: save or remove an item. Stored in the visitor's browser. */
export default function WishButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { has, toggle, ready } = useWishlist();
  const on = ready && has(id);
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={on}
      data-on={on}
      aria-label={on ? `Remove ${name} from saved items` : `Save ${name}`}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-bg/90 text-ink transition-transform hover:scale-105 ${on ? "text-accent" : ""} ${className}`}
    >
      <HeartIcon filled={on} className="h-[18px] w-[18px]" />
    </button>
  );
}
