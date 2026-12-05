import dynamic from "next/dynamic";
import { ChatIcon } from "@/components/Icons";
import { site } from "@/data/site";
import { telHref } from "@/lib/format";
import { buildMetadata, hoursText } from "@/lib/seo";
import { formatPrice } from "@/lib/format";
import { generalEnquiryLink } from "@/lib/whatsapp";

// The map is below the fold and not critical, so its code loads as a separate chunk.
const MapFacade = dynamic(() => import("@/components/MapFacade"));

export const metadata = buildMetadata({
  title: "Contact",
  description: `Address, opening hours, shipping details and phone number for ${site.name}.`,
  path: "/contact",
});

export default function ContactPage() {
  const { address } = site;
  const addressLines = [address.street, address.area, `${address.city}, ${address.state} ${address.pincode}`].filter(Boolean);

  return (
    <div className="wrap pt-header">
      <header className="pb-10 pt-14 sm:pb-14 sm:pt-20">
        <p className="eyebrow">Contact</p>
        <h1 className="display mt-5 max-w-[20ch] text-[clamp(2.25rem,5.5vw,4rem)]">Visit us, or message us</h1>
      </header>

      {/* Storefront */}
      <figure className="reveal mb-14 overflow-hidden rounded-3xl border border-line bg-tint sm:mb-20">
        <img
          src="/images/storefront.jpg"
          srcSet="/images/storefront-900.jpg 900w, /images/storefront.jpg 1248w"
          sizes="(min-width: 1320px) 1224px, 100vw"
          alt="Inside the store: wooden rails of clothes and a fitting bench in afternoon light"
          width={1248}
          height={832}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-[220px] w-full object-cover sm:h-[320px] lg:h-[400px]"
        />
      </figure>

      <div className="grid gap-12 md:grid-cols-12 md:gap-10 lg:gap-20">
        {/* Details */}
        <div className="md:col-span-5">
          <dl className="border-t border-line">
            <div className="border-b border-line py-6">
              <dt className="eyebrow">Address</dt>
              <dd className="mt-3 leading-[1.75]">
                <address className="not-italic">
                  {addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <a
                  href={site.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-line mt-3 text-[12px] font-medium uppercase tracking-[0.18em]"
                >
                  Get directions
                </a>
              </dd>
            </div>

            <div className="border-b border-line py-6">
              <dt className="eyebrow">Call</dt>
              <dd className="mt-3">
                <a href={telHref(site.phone)} className="link-line text-xl tracking-[-0.01em]">
                  {site.phone}
                </a>
              </dd>
            </div>

            <div className="border-b border-line py-6">
              <dt className="eyebrow">Email</dt>
              <dd className="mt-3 break-words">
                <a href={`mailto:${site.email}`} className="link-line">
                  {site.email}
                </a>
              </dd>
            </div>

            <div className="border-b border-line py-6">
              <dt className="eyebrow">Opening hours</dt>
              <dd className="mt-3">
                <ul className="space-y-2">
                  {site.hours.map((h) => (
                    <li key={h.label} className="flex justify-between gap-6">
                      <span>{h.label}</span>
                      <span className="text-right text-muted">{hoursText(h)}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <a href={generalEnquiryLink} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-10 min-h-[60px] w-full text-[15px]">
            <ChatIcon className="h-5 w-5" />
            Chat on WhatsApp
          </a>
          <p className="mt-4 text-sm text-muted">We usually reply within a few minutes.</p>
        </div>

        {/* Map */}
        <div className="md:col-span-7">
          <MapFacade embedUrl={site.mapEmbedUrl} title={`${site.name} on Google Maps`} />
        </div>
      </div>

      {/* Delivery info */}
      <section aria-labelledby="know-title" className="pt-20 sm:pt-28">
        <p className="eyebrow">Shipping and returns</p>
        <h2 id="know-title" className="display mt-5 text-[clamp(1.6rem,3.2vw,2.25rem)]">
          How shipping works
        </h2>
        <dl className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Ships to", value: site.shopping.deliveryAreas },
            { label: "Shipping time", value: site.shopping.deliveryTime },
            { label: "Shipping charge", value: `${formatPrice(site.shopping.deliveryFee)}. Free above ${formatPrice(site.shopping.freeDeliveryAbove)}.` },
            { label: "Returns and exchange", value: `Within ${site.shopping.returnDays} days. Items must be unworn with tags.` },
            { label: "Store pickup", value: `Ready ${site.shopping.pickupTime}. Try before you buy.` },
            { label: "Payment", value: "Cash or UPI on delivery. Online payment at checkout." },
          ].map((f) => (
            <div key={f.label} className="border-b border-line py-6 sm:pr-8">
              <dt className="eyebrow">{f.label}</dt>
              <dd className="mt-3">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
