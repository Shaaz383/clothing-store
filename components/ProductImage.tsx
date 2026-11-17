import { thumbUrl } from "@/lib/img";

type Props = {
  src?: string;
  alt: string;
  /** true only for the first picture on screen: loads straight away, at high priority */
  priority?: boolean;
  /** Use the small 300 px version. For tiles and thumbnails, never for the big gallery. */
  thumb?: boolean;
  /** "contain" shows the whole garment (default). "cover" fills the frame. */
  fit?: "contain" | "cover";
  className?: string;
};

/**
 * One real product photo from the API. A plain <img> on purpose: no image server,
 * no JavaScript, so the site works as static files on any host. Pictures below the
 * first screen load lazily, and width/height stop the page from jumping while they load.
 * "multiply" blends the photo's white background into the soft tint behind it.
 * pointer-events-none lets clicks go through the photo to the link or button behind it.
 */
export default function ProductImage({ src, alt, priority = false, thumb = false, fit = "contain", className = "" }: Props) {
  const url = thumb ? thumbUrl(src) : src;
  if (!url) return <div aria-hidden="true" className={`h-full w-full ${className}`} />;
  return (
    <img
      src={url}
      alt={alt}
      width={800}
      height={1000}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={`pointer-events-none h-full w-full select-none mix-blend-multiply ${fit === "cover" ? "object-cover object-top" : "object-contain"} ${className}`}
    />
  );
}
