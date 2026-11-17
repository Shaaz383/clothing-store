/**
 * Product photos come from the products API's CDN as 1000 × 1000 WebP files of
 * roughly 115 KB each. Next to each one is a 300 × 300 `thumbnail.webp` of about
 * 18 KB. A grid tile is about 300 px wide, so the thumbnail is the right file
 * there: six times smaller with no visible difference. Only the big product
 * gallery needs the full-size photo.
 *
 * Anything that does not look like `.../<number>.webp` is returned untouched, so
 * a different API (or a picture you add to /public) still works.
 */
export function thumbUrl(src?: string): string | undefined {
  if (!src) return src;
  return src.replace(/\/\d+\.webp$/i, "/thumbnail.webp");
}
