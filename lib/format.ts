const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 1299 → "₹1,299" (Indian digit grouping). */
export function formatPrice(value: number): string {
  return `₹${inr.format(value)}`;
}

/** "11:00" → "11:00 am" */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "+91 98765 43210" → "tel:+919876543210" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
