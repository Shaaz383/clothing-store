import type { Product } from "@/data/products";
import { site } from "@/data/site";
import { formatPrice } from "./format";

const number = site.whatsappNumber.replace(/\D/g, "");

/** Generic chat link, with an optional first message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** The general "WhatsApp Us" button. */
export const generalEnquiryLink = whatsappLink(`Hello ${site.name}! I have a question about your clothes.`);

/** "Ask about this item": product, size and colour already typed. */
export function productEnquiryLink(p: Pick<Product, "name" | "price">, size?: string, color?: string): string {
  const pick = [size ? `size ${size}` : "", color ?? ""].filter(Boolean).join(", ");
  return whatsappLink(
    `Hello ${site.name}! I would like to know more about "${p.name}" (${formatPrice(p.price)})${pick ? `, ${pick}` : ""}. Is it available?`,
  );
}
