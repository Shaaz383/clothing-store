import ShopBrowser from "@/components/ShopBrowser";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Shop",
  description: "Shop men's and women's clothing, bags, sunglasses, jewellery and watches. Filter by collection, size and price.",
  path: "/shop",
});

export default function ShopPage() {
  return (
    <div className="pt-header">
      <header className="wrap pb-8 pt-14 sm:pt-20">
        <p className="eyebrow">Shop</p>
        <h1 className="display mt-5 text-[clamp(2.6rem,7vw,5.5rem)] font-bold">Everything.</h1>
      </header>
      <ShopBrowser />
    </div>
  );
}
