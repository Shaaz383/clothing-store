import { site } from "@/data/site";

/**
 * Logo + business name. Server component.
 * The logo comes from `site.logo` in data/site.ts. If src is empty,
 * only the name is shown. Fixed 32px box, so nothing shifts while it loads.
 */
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <>
      {site.logo.src ? (
        <img
          src={site.logo.src}
          alt=""
          width={size}
          height={size}
          decoding="async"
          className="shrink-0 object-contain"
          style={{ width: size, height: size }}
        />
      ) : null}
      <span>{site.name}</span>
    </>
  );
}
