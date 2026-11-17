"use client";

import type { Color, Product } from "@/data/products";

/** Colour swatches. */
export function ColorPicker({ colors, value, onChange }: { colors: Color[]; value: string; onChange: (name: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-3">
      {colors.map((c) => {
        const on = c.name === value;
        return (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
            className={`relative h-9 w-9 rounded-full border transition-shadow ${on ? "border-ink shadow-[0_0_0_2px_rgb(var(--bg)),0_0_0_3.5px_rgb(var(--text))]" : "border-line"}`}
            style={{ background: c.hex }}
          />
        );
      })}
    </div>
  );
}

/** Size buttons. Sold-out sizes are shown crossed out and cannot be picked. */
export function SizePicker({
  product,
  value,
  onChange,
  invalid,
}: {
  product: Pick<Product, "sizes" | "soldOut">;
  value: string;
  onChange: (size: string) => void;
  invalid?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Size" aria-invalid={invalid} className="flex flex-wrap gap-2">
      {product.sizes.map((s) => {
        const out = product.soldOut?.includes(s);
        const on = s === value;
        const wide = s.length > 3;
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={out}
            disabled={out}
            onClick={() => onChange(s)}
            className={`relative h-11 ${wide ? "min-w-[96px]" : "min-w-[52px]"} rounded border px-3 text-[13px] font-medium transition-colors ${
              on ? "border-primary bg-primary text-onprimary" : out ? "border-line text-muted/50" : invalid ? "border-nonveg hover:border-ink" : "border-line hover:border-ink"
            }`}
          >
            <span className={out ? "line-through" : ""}>{s}</span>
          </button>
        );
      })}
    </div>
  );
}
