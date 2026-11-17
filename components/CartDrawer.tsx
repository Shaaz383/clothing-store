"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { enquiryMessage, payLabel, submitEnquiry, type Order, type PayMethod } from "@/lib/order";
import { whatsappLink } from "@/lib/whatsapp";
import { useCart } from "./CartProvider";
import ProductImage from "./ProductImage";
import { ArrowLeftIcon, ChatIcon, CloseIcon } from "./Icons";
import Stepper from "./Stepper";

type Step = "cart" | "details" | "processing" | "done";
type Errors = Partial<Record<"name" | "mobile" | "address", string>>;

const TITLES: Record<Step, string> = {
  cart: "Your cart",
  details: "Checkout",
  processing: "Please wait",
  done: "Enquiry placed",
};

const METHODS: PayMethod[] = ["cod", "upi", "online"];
const { shopping } = site;

/**
 * The whole shopping flow in one slide-in panel:
 *   1. Cart        quantities, delivery or pickup, coupon, bill
 *   2. Checkout    name, mobile, address, time slot, payment
 *   3. Processing  short wait while the enquiry is registered
 *   4. Done        animated "enquiry placed" screen with the enquiry summary
 *                  and the "Send enquiry on WhatsApp" button
 */
export default function CartDrawer() {
  const {
    open, closeCart, lines, count, totals, mode, setMode, coupon, applyCoupon, removeCoupon, inc, dec, remove, clear,
  } = useCart();

  const [vis, setVis] = useState(false);
  const [step, setStep] = useState<Step>("cart");
  const [form, setForm] = useState({ name: "", mobile: "", address: "", note: "" });
  const [method, setMethod] = useState<PayMethod>("cod");
  const [errors, setErrors] = useState<Errors>({});
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState("");
  const [placed, setPlaced] = useState<{ id: string; order: Order } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setVis(open), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  // Prefill name, mobile and address from the last order.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("clothing-customer") ?? "{}") as Partial<typeof form>;
      setForm((f) => ({ ...f, name: saved.name ?? f.name, mobile: saved.mobile ?? f.mobile, address: saved.address ?? f.address }));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && step !== "processing") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step, closeCart]);

  useEffect(() => {
    if (open || step === "processing") return;
    const t = window.setTimeout(() => {
      setStep("cart");
      setPlaced(null);
      setErrors({});
    }, 400);
    return () => window.clearTimeout(t);
  }, [open, step]);

  useEffect(() => {
    if (step === "details" && count === 0) setStep("cart");
  }, [step, count]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const delivery = mode === "delivery";
  const blocked = delivery && totals.belowMin > 0;

  function onApply(e?: FormEvent) {
    e?.preventDefault();
    const msg = applyCoupon(code);
    setCodeMsg(msg);
    if (!msg) setCode("");
  }

  function validate(): Errors {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^[6-9]\d{9}$/.test(form.mobile)) e.mobile = "Enter a 10-digit mobile number.";
    if (delivery && form.address.trim().length < 8) e.address = "Please enter your full delivery address.";
    return e;
  }

  async function onPlace(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = (["name", "mobile", "address"] as const).find((k) => e[k]);
      if (first) document.getElementById(`f-${first}`)?.focus();
      return;
    }

    const order: Order = {
      lines: lines.map((l) => ({ id: l.item.id, name: l.item.name, variant: l.color && l.color !== "As pictured" ? `${l.size} · ${l.color}` : l.size, qty: l.qty, price: l.item.price })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      delivery: totals.delivery,
      total: totals.total,
      mode,
      name: form.name.trim(),
      mobile: form.mobile,
      address: delivery ? form.address.trim() : "",
      note: form.note.trim(),
      method,
      coupon: coupon?.code,
    };

    try {
      localStorage.setItem("clothing-customer", JSON.stringify({ name: order.name, mobile: order.mobile, address: form.address.trim() }));
    } catch {
      /* ignore */
    }

    setStep("processing");
    try {
      const { enquiryId } = await submitEnquiry(order);
      setPlaced({ id: enquiryId, order });
      clear();
      setStep("done");
    } catch {
      setStep("details");
      setErrors({ mobile: "Something went wrong. Please try again." });
    }
  }

  const busy = step === "processing";
  const eta = delivery ? shopping.deliveryTime : shopping.pickupTime;
  const freePct = Math.min(100, Math.round((totals.subtotal / shopping.freeDeliveryAbove) * 100));

  return (
    <>
      <div
        onClick={() => !busy && closeCart()}
        aria-hidden="true"
        className={`fixed inset-0 z-[75] bg-black/45 transition-opacity duration-300 ${vis ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        aria-hidden={!vis}
        style={{
          visibility: vis ? "visible" : "hidden",
          transition: `transform 380ms cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s linear ${vis ? "0s" : "380ms"}`,
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
          paddingRight: "env(safe-area-inset-right)",
        }}
        className={`fixed inset-y-0 right-0 z-[80] flex w-full flex-col border-l border-line bg-bg text-ink sm:max-w-[460px] ${vis ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Top bar */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-3 pr-2">
          <div className="flex items-center gap-1">
            {step === "details" ? (
              <button type="button" onClick={() => setStep("cart")} aria-label="Back to cart" className="inline-flex h-11 w-11 items-center justify-center rounded hover:opacity-60">
                <ArrowLeftIcon />
              </button>
            ) : (
              <span className="w-2" />
            )}
            <h2 className="text-[15px] font-medium tracking-[-0.005em]">
              {TITLES[step]}
              {step === "cart" && count > 0 ? <span className="ml-2 font-light text-muted">({count})</span> : null}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={closeCart} disabled={busy} aria-label="Close cart" className="inline-flex h-11 w-11 items-center justify-center rounded hover:opacity-60 disabled:opacity-30">
            <CloseIcon />
          </button>
        </div>

        {/* ── Step 1: cart ───────────────────────────── */}
        {step === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-start justify-center pb-16">
                  <p className="eyebrow">Cart</p>
                  <p className="display mt-4 text-3xl">Your cart is empty.</p>
                  <p className="mt-3 max-w-xs text-muted">Find something you love and add it to your cart.</p>
                  <Link href="/shop" onClick={closeCart} className="btn btn-primary mt-8">
                    Start shopping
                  </Link>
                </div>
              ) : (
                <>
                  {/* Delivery or pickup */}
                  <div role="group" aria-label="How do you want your order?" className="mt-5 grid grid-cols-2 gap-1 rounded-md border border-line bg-surface p-1">
                    {(["delivery", "pickup"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={mode === m}
                        onClick={() => setMode(m)}
                        className={`h-10 rounded text-[12px] font-medium uppercase tracking-[0.16em] transition-colors ${mode === m ? "bg-primary text-onprimary" : "text-muted hover:text-ink"}`}
                      >
                        {m === "delivery" ? "Home delivery" : "Store pickup"}
                      </button>
                    ))}
                  </div>

                  {/* Free delivery progress */}
                  {delivery && (
                    <div className="mt-4" aria-live="polite">
                      <p className="text-[13px]">
                        {totals.toFree > 0 ? (
                          <>
                            Add <span className="font-medium">{formatPrice(totals.toFree)}</span> more for free delivery
                          </>
                        ) : (
                          <span className="font-medium text-primary">You get free delivery</span>
                        )}
                      </p>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={freePct} aria-label="Progress to free delivery">
                        <div className="h-full origin-left rounded-full bg-primary transition-transform duration-500" style={{ transform: `scaleX(${freePct / 100})` }} />
                      </div>
                    </div>
                  )}

                  <ul className="mt-2">
                    {lines.map(({ key, item, size, color, qty }) => (
                      <li key={key} className="flex gap-3.5 border-b border-line py-4">
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-md bg-tint">
                          <ProductImage src={item.images[0]} alt="" thumb />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium leading-snug">{item.name}</p>
                          <p className="mt-0.5 text-[12px] text-muted">
                            Size {size}{color && color !== "As pictured" ? ` · ${color}` : ""}
                          </p>
                          <p className="mt-0.5 text-[12px] tabular-nums text-muted">{formatPrice(item.price)}</p>
                          <button type="button" onClick={() => remove(key)} className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted underline-offset-4 hover:text-ink hover:underline">
                            Remove
                          </button>
                        </div>
                        <div className="flex flex-col items-end justify-between gap-2">
                          <Stepper size="sm" qty={qty} name={item.name} onInc={() => inc(key)} onDec={() => dec(key)} />
                          <p className="text-[14px] tabular-nums">{formatPrice(item.price * qty)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Coupon */}
                  <div className="py-5">
                    <p className="eyebrow">Coupon</p>
                    {coupon ? (
                      <div className="mt-3 flex items-center justify-between rounded border border-primary bg-surface px-4 py-3">
                        <div>
                          <p className="text-[13px] font-semibold tracking-[0.08em]">{coupon.code}</p>
                          <p className="mt-0.5 text-[12px] text-muted">
                            {totals.discount > 0 ? `You save ${formatPrice(totals.discount)}` : `Add items worth ${formatPrice(coupon.minSubtotal - totals.subtotal)} more to use this`}
                          </p>
                        </div>
                        <button type="button" onClick={() => { removeCoupon(); setCodeMsg(""); }} className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted hover:text-ink">
                          Remove
                        </button>
                      </div>
                    ) : (
                      <>
                        <form onSubmit={onApply} className="mt-3 flex gap-2" noValidate>
                          <label htmlFor="f-coupon" className="sr-only">Coupon code</label>
                          <input
                            id="f-coupon"
                            type="text"
                            value={code}
                            onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeMsg(""); }}
                            placeholder="Enter code"
                            autoComplete="off"
                            aria-describedby={codeMsg ? "e-coupon" : undefined}
                            className={`h-11 min-w-0 flex-1 rounded border bg-surface px-4 text-[14px] font-normal uppercase tracking-[0.06em] placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/70 ${codeMsg ? "border-nonveg" : "border-line focus:border-ink"}`}
                          />
                          <button type="submit" className="btn btn-outline min-h-11 px-5">Apply</button>
                        </form>
                        {codeMsg && <p id="e-coupon" role="alert" className="mt-2 text-[13px] text-nonveg">{codeMsg}</p>}
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {shopping.coupons.map((c) => (
                            <li key={c.code}>
                              <button type="button" onClick={() => { setCode(c.code); setCodeMsg(""); }} className="rounded border border-dashed border-line px-3 py-1.5 text-left text-[12px] hover:border-ink">
                                <span className="font-semibold tracking-[0.08em]">{c.code}</span>
                                <span className="ml-2 text-muted">{c.label}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {lines.length > 0 && (
              <div className="shrink-0 border-t border-line px-5 pb-5 pt-4">
                <dl className="space-y-1.5 text-[14px]">
                  <div className="flex justify-between text-muted">
                    <dt>Items total</dt>
                    <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-primary">
                      <dt>Coupon discount</dt>
                      <dd className="tabular-nums">− {formatPrice(totals.discount)}</dd>
                    </div>
                  )}
                  {delivery && (
                    <div className="flex justify-between text-muted">
                      <dt>Shipping</dt>
                      <dd className="tabular-nums">{totals.delivery ? formatPrice(totals.delivery) : "Free"}</dd>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 text-[16px] font-medium">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
                  </div>
                </dl>
                {totals.savings > 0 && (
                  <p className="mt-2 text-[12px] font-medium text-accent">You are saving {formatPrice(totals.savings)} on this order</p>
                )}
                {blocked && (
                  <p role="status" className="mt-2 text-[12px] text-muted">
                    Minimum order for delivery is {formatPrice(shopping.minOrder)}. Add {formatPrice(totals.belowMin)} more, or choose store pickup.
                  </p>
                )}
                <button type="button" disabled={blocked} onClick={() => setStep("details")} className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-40">
                  Continue to checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* ── Step 2: details + payment ──────────────── */}
        {step === "details" && (
          <form onSubmit={onPlace} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
              <p className="text-[14px] leading-relaxed text-muted">
                {delivery ? `Delivering to: ${shopping.deliveryAreas}.` : "You will collect your order from the store."}
              </p>

              <Field label="Your name" id="f-name" error={errors.name}>
                <input id="f-name" type="text" autoComplete="name" value={form.name} onChange={(e) => set("name")(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} placeholder="Full name" className={inputCls(errors.name)} />
              </Field>

              <Field label="Mobile number" id="f-mobile" error={errors.mobile}>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-muted">+91</span>
                  <input id="f-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.mobile} onChange={(e) => set("mobile")(e.target.value.replace(/\D/g, ""))} aria-invalid={!!errors.mobile} aria-describedby={errors.mobile ? "e-mobile" : undefined} placeholder="10-digit number" className={`${inputCls(errors.mobile)} pl-14`} />
                </div>
              </Field>

              {delivery && (
                <Field label="Delivery address" id="f-address" error={errors.address}>
                  <textarea id="f-address" rows={3} autoComplete="street-address" value={form.address} onChange={(e) => set("address")(e.target.value)} aria-invalid={!!errors.address} aria-describedby={errors.address ? "e-address" : undefined} placeholder="House / flat no., street, area, landmark" className={`${inputCls(errors.address)} h-auto resize-none py-3 leading-relaxed`} />
                </Field>
              )}

              <Field label="Note (optional)" id="f-note">
                <input id="f-note" type="text" maxLength={120} value={form.note} onChange={(e) => set("note")(e.target.value)} placeholder="Gift wrap, call before delivery..." className={inputCls()} />
              </Field>

              <fieldset>
                <legend className="eyebrow">Pay with</legend>
                <div className="mt-3 space-y-2">
                  {METHODS.map((m) => {
                    const on = method === m;
                    return (
                      <label key={m} className={`flex min-h-[52px] cursor-pointer items-center justify-between rounded border px-4 text-[14px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${on ? "border-primary bg-surface" : "border-line hover:border-ink"}`}>
                        <span>{payLabel(m, mode)}</span>
                        <input type="radio" name="method" value={m} checked={on} onChange={() => setMethod(m)} className="sr-only" />
                        <span aria-hidden="true" className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border ${on ? "border-primary" : "border-line"}`}>
                          {on && <span className="h-2 w-2 rounded-full bg-primary" />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {shopping.demo && (
                <p className="border-t border-line pt-4 text-[12px] leading-relaxed text-muted">
                  Demo mode: no money is charged. To actually reach the store, send the enquiry on WhatsApp from the next screen.
                </p>
              )}
            </div>

            <div className="shrink-0 border-t border-line px-5 pb-5 pt-4">
              <div className="mb-3 flex items-baseline justify-between text-[14px]">
                <span className="text-muted">{count} {count === 1 ? "item" : "items"}</span>
                <span className="text-[16px] font-medium tabular-nums">{formatPrice(totals.total)}</span>
              </div>
              <button type="submit" className="btn btn-primary w-full">
                Send enquiry
              </button>
              <p className="mt-2 text-center text-[12px] leading-relaxed text-muted">
                No payment is taken now. We confirm your pieces and the final amount with you first.
              </p>
            </div>
          </form>
        )}

        {/* ── Step 3: processing ─────────────────────── */}
        {step === "processing" && (
          <div role="status" className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
            <svg viewBox="0 0 48 48" className="anim-spin h-12 w-12" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="20" stroke="rgb(var(--line))" strokeWidth="2" />
              <path d="M24 4a20 20 0 0 1 20 20" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div>
              <p className="text-lg font-medium tracking-[-0.01em]">Registering your enquiry…</p>
              <p className="mt-2 text-[14px] text-muted">Please do not close this screen.</p>
            </div>
          </div>
        )}

        {/* ── Step 4: enquiry placed ─────────────────── */}
        {step === "done" && placed && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-5 py-8">
              <div className="flex items-center gap-5">
                <div className="relative h-20 w-20 shrink-0">
                  <span className="anim-ring absolute inset-0 rounded-full border border-accent" aria-hidden="true" />
                  <svg viewBox="0 0 64 64" className="relative h-20 w-20" fill="none" aria-hidden="true">
                    <circle className="circle-path" cx="32" cy="32" r="28" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 32 32)" />
                    <path className="check-path" d="M20 33l8 8 16-17" stroke="rgb(var(--primary))" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="anim-rise" style={{ "--d": "500ms" } as React.CSSProperties}>
                  <p className="eyebrow">Enquiry {placed.id}</p>
                  <h3 className="display mt-2 text-[28px]">Enquiry placed</h3>
                </div>
              </div>

              <p className="anim-rise mt-6 text-[14px] leading-relaxed text-muted" style={{ "--d": "700ms" } as React.CSSProperties}>
                Thank you, <span className="text-ink">{placed.order.name}</span>. Your enquiry has been placed successfully. Our team will review it and contact you on{" "}
                <span className="text-ink">{placed.order.mobile}</span> shortly.
              </p>

              <p className="anim-rise mt-3 text-[14px] leading-relaxed text-muted" style={{ "--d": "780ms" } as React.CSSProperties}>
                Nothing has been charged. We confirm stock, the final amount and the{" "}
                {placed.order.mode === "delivery" ? "delivery time" : "pickup time"} with you first — expected{" "}
                <span className="text-ink">{eta}</span>.
              </p>

              {/* Receipt */}
              <div className="anim-rise mt-7 rounded-md border border-line bg-surface" style={{ "--d": "850ms" } as React.CSSProperties}>
                <div className="flex items-center justify-between border-b border-dashed border-line px-4 py-3">
                  <span className="eyebrow">Enquiry summary</span>
                  <span className="text-[12px] font-medium">{placed.order.mode === "delivery" ? "Home delivery" : "Store pickup"}</span>
                </div>
                <ul className="space-y-2.5 px-4 py-4 text-[14px]">
                  {placed.order.lines.map((l, i) => (
                    <li key={l.id} className="anim-rise flex justify-between gap-4" style={{ "--d": `${1000 + i * 70}ms` } as React.CSSProperties}>
                      <span>
                        <span className="tabular-nums text-muted">{l.qty} ×</span> {l.name} <span className="text-muted">· {l.variant}</span>
                      </span>
                      <span className="tabular-nums text-muted">{formatPrice(l.qty * l.price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="space-y-1 border-t border-dashed border-line px-4 py-3 text-[13px] text-muted">
                  {placed.order.discount > 0 && (
                    <div className="flex justify-between"><span>Coupon {placed.order.coupon}</span><span className="tabular-nums">− {formatPrice(placed.order.discount)}</span></div>
                  )}
                  {placed.order.mode === "delivery" && (
                    <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{placed.order.delivery ? formatPrice(placed.order.delivery) : "Free"}</span></div>
                  )}
                  <div className="flex justify-between pt-1 text-[14px] font-medium text-ink">
                    <span>Estimated total <span className="font-light text-muted">· {payLabel(placed.order.method, placed.order.mode)}</span></span>
                    <span className="tabular-nums">{formatPrice(placed.order.total)}</span>
                  </div>
                </div>
              </div>

              {placed.order.mode === "delivery" && (
                <p className="anim-rise mt-4 text-[13px] leading-relaxed text-muted" style={{ "--d": "1100ms" } as React.CSSProperties}>
                  Delivering to: <span className="text-ink">{placed.order.address}</span>
                </p>
              )}

              {/* What happens next */}
              <ol className="mt-8">
                <TimelineStep state="done" title="Enquiry received" meta="Just now" delay={1200} connector />
                <TimelineStep state="active" title="Our team reviews your request" meta="Shortly" delay={1400} connector />
                <TimelineStep
                  state="todo"
                  title={placed.order.mode === "delivery" ? "We call to confirm delivery" : "We call to confirm your pickup"}
                  delay={1600}
                />
              </ol>
            </div>

            <div className="shrink-0 space-y-3 border-t border-line px-5 pb-5 pt-4">
              <p className="rounded border border-line bg-surface px-4 py-3 text-[13px] leading-relaxed text-muted">
                <span className="font-medium text-ink">One last step:</span> tap the button below to send your enquiry on WhatsApp. This delivers it straight to our store, so we can confirm your pieces and reply faster.
              </p>
              <a href={whatsappLink(enquiryMessage(placed.order, placed.id))} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">
                <ChatIcon className="h-[18px] w-[18px]" />
                Send enquiry on WhatsApp
              </a>
              <button type="button" onClick={closeCart} className="btn btn-outline w-full">
                Continue shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function inputCls(error?: string) {
  return `h-12 w-full rounded border bg-surface px-4 text-[15px] font-normal text-ink placeholder:text-muted/70 ${
    error ? "border-nonveg" : "border-line focus:border-ink"
  }`;
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block">
        {label}
      </label>
      {children}
      {error && (
        <p id={id.replace("f-", "e-")} role="alert" className="mt-2 text-[13px] text-nonveg">
          {error}
        </p>
      )}
    </div>
  );
}

function TimelineStep({
  state,
  title,
  meta,
  delay,
  connector,
}: {
  state: "done" | "active" | "todo";
  title: string;
  meta?: string;
  delay: number;
  connector?: boolean;
}) {
  return (
    <li className="anim-rise relative flex gap-4 pb-6 last:pb-0" style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {connector && (
        <span aria-hidden="true" className="absolute left-[9px] top-5 h-[calc(100%-12px)] w-px bg-line">
          {state === "done" && <span className="block h-full w-full bg-accent" />}
        </span>
      )}
      <span className="relative mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center">
        {state === "done" && (
          <span className="flex h-[19px] w-[19px] items-center justify-center rounded-full bg-primary text-onprimary">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
        )}
        {state === "active" && (
          <>
            <span className="anim-beat absolute h-3 w-3 rounded-full bg-accent" />
            <span className="relative h-2 w-2 rounded-full bg-accent" />
          </>
        )}
        {state === "todo" && <span className="h-[19px] w-[19px] rounded-full border border-line" />}
      </span>
      <div>
        <p className={`text-[14px] ${state === "todo" ? "text-muted" : "font-medium"}`}>{title}</p>
        {meta && <p className="mt-0.5 text-[13px] text-muted">{meta}</p>}
      </div>
    </li>
  );
}
