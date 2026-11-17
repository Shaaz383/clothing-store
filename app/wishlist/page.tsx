import WishlistView from "@/components/WishlistView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Saved items",
  description: "Clothes you have saved to buy later.",
  path: "/wishlist",
});

export default function WishlistPage() {
  return (
    <div className="wrap pt-header">
      <header className="pb-10 pt-14 sm:pb-14 sm:pt-20">
        <p className="eyebrow">Saved</p>
        <h1 className="display mt-5 text-[clamp(2.25rem,6vw,4.25rem)]">Your saved items</h1>
      </header>
      <WishlistView />
    </div>
  );
}
