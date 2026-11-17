import Link from "next/link";
import { site } from "@/data/site";
import { telHref } from "@/lib/format";
import { hoursText } from "@/lib/seo";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/collections", label: "Collections" },
  { href: "/shop", label: "Shop" },
  { href: "/shop#men", label: "Men" },
  { href: "/shop#women", label: "Women" },
  { href: "/wishlist", label: "Saved items" },
  { href: "/contact", label: "Contact" },
];

/** Simple footer: name, hours, links, "Powered by" line. Server component. */
export default function Footer() {
  const socials = [
    { label: "Instagram", href: site.socials.instagram },
    { label: "Facebook", href: site.socials.facebook },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24 border-t border-line sm:mt-32">
      <div className="wrap grid gap-12 py-14 sm:py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="flex items-center gap-3 text-lg font-semibold tracking-[-0.01em]">
            <Logo size={36} />
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">{site.tagline}</p>
          <a href={telHref(site.phone)} className="link-line mt-5 text-sm">
            {site.phone}
          </a>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow">Open</p>
          <ul className="mt-4 space-y-3 text-sm">
            {site.hours.map((h) => (
              <li key={h.label}>
                <span className="block">{h.label}</span>
                <span className="text-muted">{hoursText(h)}</span>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="md:col-span-2">
          <p className="eyebrow">Pages</p>
          <ul className="mt-4 space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 text-sm hover:opacity-70">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {socials.length > 0 && (
          <div className="md:col-span-2">
            <p className="eyebrow">Follow</p>
            <ul className="mt-4 space-y-1">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-sm hover:opacity-70">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-line">
        {/* Extra bottom space on phones so the cart bar never covers this line */}
        <div className="wrap flex flex-col gap-2 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-6 text-xs text-muted sm:flex-row sm:justify-between md:pb-6">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <p>
            Powered by{" "}
            {site.poweredBy.url ? (
              <a href={site.poweredBy.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {site.poweredBy.name}
              </a>
            ) : (
              site.poweredBy.name
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
