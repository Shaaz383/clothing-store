import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import CatalogProvider from "@/components/CatalogProvider";
import CursorFollower from "@/components/CursorFollower";
import { toCatalogProduct, type Product } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import CartProvider from "@/components/CartProvider";
import CartRoot from "@/components/CartRoot";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WishlistProvider from "@/components/WishlistProvider";
import RevealObserver from "@/components/RevealObserver";
import { site } from "@/data/site";
import { buildMetadata, storeJsonLd } from "@/lib/seo";
import { generalEnquiryLink } from "@/lib/whatsapp";
import "./globals.css";

/** Two fonts, self-hosted by next/font (downloaded at build time, served from your own domain). */
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700"], display: "swap", variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

// Site-wide defaults. Each page adds its own title, canonical and share tags.
const { title: _t, alternates: _a, ...shared } = buildMetadata({ path: "/" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: { default: `${site.name} — Men & Women Clothing Store`, template: `%s | ${site.name}` },
  ...shared,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page use the whole screen, notch and home-indicator included.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F5F1" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0D0D" },
  ],
};

/**
 * Runs before first paint (inline in <head>), so there is never a flash:
 *  - applies the saved theme (light unless the visitor chose dark)
 *  - adds the "js" class that switches on the scroll-reveal styles
 */
const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(localStorage.getItem("theme")==="dark")d.classList.add("dark")}catch(e){}})();`;

/**
 * The origin the product photos are served from. Opening the connection (DNS +
 * TLS) while the page is still parsing means the hero photo starts downloading
 * a whole round trip sooner — that is usually the largest element on the page.
 */
function photoOrigin(products: Product[]): string {
  for (const p of products) {
    const src = p.images[0];
    if (!src) continue;
    try {
      return new URL(src).origin;
    } catch {
      /* a relative or unusual URL: nothing to preconnect to */
    }
  }
  return "";
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getCatalog();
  const cdn = photoOrigin(products);
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {cdn && <link rel="preconnect" href={cdn} />}
        {cdn && <link rel="dns-prefetch" href={cdn} />}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <CatalogProvider products={products.map(toCatalogProduct)}>
        <CartProvider>
        <WishlistProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header name={site.name} whatsappHref={generalEnquiryLink} />
          <main id="main">{children}</main>
          <Footer />
          <CartRoot />
          <CursorFollower />
        </WishlistProvider>
        </CartProvider>
        </CatalogProvider>
        <RevealObserver />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd()).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
