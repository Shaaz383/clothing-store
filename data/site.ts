/**
 * ─────────────────────────────────────────────────────────────
 *  SITE SETTINGS  —  the ONE file you edit for your store.
 * ─────────────────────────────────────────────────────────────
 *  Change the text between the quotes, save, and the whole site
 *  (navbar, footer, cart, checkout, Google search data) updates.
 *
 *  Everything below is a placeholder. Replace it with your own details.
 *  Keep this file free of imports so scripts/make-assets.mjs can read it.
 */

export type OpeningHours = {
  label: string;
  /** Full English day names (used for Google search data) */
  days: string[];
  /** 24h format "HH:MM" */
  opens: string;
  closes: string;
};

export const site = {
  // ── Identity ───────────────────────────────────────────────
  name: "Store Name",
  tagline: "New season. New you. Winter, summer, casual and party collections for men and women, delivered to your door.",
  description:
    "Shop shirts, t-shirts, jeans, jackets, dresses, tops and more for men and women. Easy returns, cash on delivery and home delivery. Add a short description of your store here.",
  ownerName: "Owner Name",

  /** Square PNG, 192 × 192 px or more, transparent background. "" = show only the name. */
  logo: { src: "/images/logo.png", alt: "Store logo" },

  /** Live website address, no trailing slash. Or set NEXT_PUBLIC_SITE_URL on Vercel. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-store.vercel.app",

  // ── Contact ────────────────────────────────────────────────
  phone: "+91 00000 00000",
  email: "hello@your-store.com",
  /** Country code + number, digits only. Orders and enquiries are sent here. */
  whatsappNumber: "910000000000",

  address: {
    street: "Shop No. 00, Street Address",
    area: "Area / Landmark",
    city: "City",
    state: "State",
    pincode: "000000",
  },

  hours: [
    {
      label: "Every day",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "21:30",
    },
  ] satisfies OpeningHours[],

  // Open your store on Google Maps → Share → Embed a map → copy the src="..." link.
  mapEmbedUrl: "https://www.google.com/maps?q=Your+Store+Address&output=embed",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Your+Store+Address",

  socials: {
    instagram: "https://instagram.com/yourstore",
    facebook: "https://facebook.com/yourstore",
  },

  // ── Online shopping rules ──────────────────────────────────
  shopping: {
    /** Delivery charge in rupees. It is free above `freeDeliveryAbove`. */
    deliveryFee: 79,
    freeDeliveryAbove: 1499,
    /** Smallest order we deliver, in rupees (0 = no minimum). Pickup has no minimum. */
    minOrder: 0,
    deliveryAreas: "All over India",
    deliveryTime: "in 3 to 5 working days",
    pickupTime: "in 2 hours",
    /** Days a customer has to return or exchange an item. */
    returnDays: 7,
    /**
     * Discount codes. percent = % off the items total, flat = fixed rupees off,
     * maxOff = most rupees it can take off, minSubtotal = smallest cart it works on.
     */
    coupons: [
      { code: "WELCOME10", percent: 10, maxOff: 300, minSubtotal: 999, label: "10% off your order, up to ₹300" },
      { code: "STYLE200", percent: 0, flat: 200, minSubtotal: 1999, label: "₹200 off orders above ₹1,999" },
    ] as { code: string; percent: number; flat?: number; maxOff?: number; minSubtotal: number; label: string }[],
    /**
     * true = checkout is a DEMO: nothing is charged and no order is really sent.
     * See README, section "Going live", to connect real payments and orders.
     */
    demo: true,
  },

  // ── Home page ──────────────────────────────────────────────
  perks: [
    { title: "Free delivery", text: "On orders above ₹1,499." },
    { title: "Easy returns", text: "Return or exchange within 7 days." },
    { title: "Pay on delivery", text: "Cash or UPI when it arrives." },
    { title: "Quality checked", text: "Every piece is inspected before it ships." },
  ],

  /** Scrolling words under the hero. */
  marquee: ["New season", "Winter edit", "Summer drop", "Party wear", "Everyday casual", "Free delivery over ₹1,499"],

  /** Numbers on the Home page. Replace with your own real figures. */
  stats: [
    { value: 5000, suffix: "+", label: "Happy customers" },
    { value: 100, suffix: "%", label: "Quality checked" },
    { value: 7, suffix: " day", label: "Easy returns" },
    { value: 5, suffix: "", label: "Collections" },
  ],

  /** Size chart shown on every product page (body measurements in inches). Edit freely. */
  sizeGuide: {
    note: "Measurements are body measurements in inches. If you are between sizes, choose the larger one.",
    headers: ["Size", "Chest / Bust", "Waist", "Hip"],
    rows: [
      ["XS", "32", "26", "35"],
      ["S", "34", "28", "37"],
      ["M", "36", "30", "39"],
      ["L", "38", "32", "41"],
      ["XL", "40", "34", "43"],
      ["XXL", "42", "36", "45"],
    ],
  },

  poweredBy: { name: "Your Studio Name", url: "" },
} as const;

export type Site = typeof site;
