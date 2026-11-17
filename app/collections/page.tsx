import CollectionCard from "@/components/CollectionCard";
import { collections, inCollection } from "@/data/collections";
import { getCatalog } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Collections",
  description: "Winter, summer, casual, party and accessories. Shop clothes by collection.",
  path: "/collections",
});
export const dynamic = "force-static";

export default async function CollectionsPage() {
  const all = await getCatalog();
  return (
    <div className="wrap pt-header">
      <header className="pb-12 pt-14 sm:pt-20">
        <p className="eyebrow">Collections</p>
        <h1 className="display mt-5 text-[clamp(2.6rem,7vw,5.5rem)] font-bold">Pick a mood.</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {collections.map((c, i) => {
          const items = inCollection(all, c.slug).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
          return (
            <div key={c.slug} className="reveal" style={{ "--d": `${i * 80}ms` } as React.CSSProperties}>
              <CollectionCard c={c} img={items[0]?.images[0]} count={items.length} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
