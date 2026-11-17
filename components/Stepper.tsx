"use client";

import { MinusIcon, PlusIcon } from "./Icons";

type Props = {
  qty: number;
  name: string;
  onInc: () => void;
  onDec: () => void;
  size?: "md" | "sm";
};

/** − 2 + quantity control. */
export default function Stepper({ qty, name, onInc, onDec, size = "md" }: Props) {
  const box = size === "md" ? "h-10 w-full" : "h-9 w-[92px]";
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className={`inline-flex items-center justify-between rounded border border-primary bg-surface ${box}`}>
      <button type="button" onClick={onDec} aria-label={`Remove one ${name}`} className="inline-flex h-full w-9 items-center justify-center hover:opacity-60">
        <MinusIcon className="h-4 w-4" />
      </button>
      <span aria-live="polite" className="min-w-5 text-center text-[14px] font-medium tabular-nums">
        {qty}
      </span>
      <button type="button" onClick={onInc} aria-label={`Add one more ${name}`} className="inline-flex h-full w-9 items-center justify-center hover:opacity-60">
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
