import { site } from "@/data/site";
import type { Mode } from "./pricing";

export type PayMethod = "cod" | "upi" | "online";

export type OrderLine = { id: string; name: string; variant: string; qty: number; price: number };

export type Order = {
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  mode: Mode;
  name: string;
  mobile: string;
  address: string;
  note: string;
  method: PayMethod;
  coupon?: string;
};

export type EnquiryResult = { enquiryId: string };

export const payLabels: Record<PayMethod, string> = {
  cod: "Cash on delivery",
  upi: "UPI on delivery",
  online: "Pay online now",
};

export function payLabel(method: PayMethod, mode: Mode): string {
  if (mode === "pickup") return method === "online" ? "Pay online now" : "Pay at the store";
  return payLabels[method];
}

/**
 * ─────────────────────────────────────────────────────────────
 *  DEMO ENQUIRY SUBMISSION
 * ─────────────────────────────────────────────────────────────
 *  This is a SIMULATION. It waits a moment and returns an enquiry
 *  reference, so you can show the full flow to a store owner. Nothing is
 *  charged and no enquiry reaches the store yet.
 *
 *  An enquiry reaches the store through the "Send enquiry on WhatsApp"
 *  button on the confirmation screen, which opens WhatsApp with all the
 *  details already typed in.
 *
 *  To also store every enquiry, replace the body of this function with a
 *  call to your backend. The README has the steps. The rest of the site
 *  does not change.
 */
export async function submitEnquiry(order: Order): Promise<EnquiryResult> {
  void order;
  await new Promise((resolve) => setTimeout(resolve, 1700));
  const n = Math.floor(10000 + Math.random() * 90000);
  return { enquiryId: `ENQ-${n}` };
}

/** Plain-text enquiry summary for the "Send enquiry on WhatsApp" button. */
export function enquiryMessage(order: Order, enquiryId: string): string {
  const lines = order.lines.map((l) => `${l.qty} x ${l.name} (${l.variant})`).join("\n");
  return (
    `New enquiry ${enquiryId} for ${site.name}\n` +
    `This is an enquiry, not a confirmed order.\n` +
    `${order.mode === "pickup" ? "Store pickup" : "Home delivery"}\n` +
    `${order.name} | ${order.mobile}\n` +
    (order.mode === "delivery" ? `Address: ${order.address}\n` : "") +
    `\n${lines}\n\n` +
    (order.discount ? `Discount${order.coupon ? ` (${order.coupon})` : ""}: -Rs ${order.discount}\n` : "") +
    (order.mode === "delivery" ? `Shipping: ${order.delivery ? `Rs ${order.delivery}` : "Free"}\n` : "") +
    `Estimated total: Rs ${order.total} (${payLabel(order.method, order.mode)})\n` +
    (order.note ? `Note: ${order.note}\n` : "") +
    `\nPlease confirm availability, the final amount and the delivery time for this enquiry.`
  );
}
