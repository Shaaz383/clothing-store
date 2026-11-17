// `npm run analyze` opens the bundle report. The analyzer is only loaded for that,
// so a normal build never needs it (and never breaks if it is not installed).
const withBundleAnalyzer =
  process.env.ANALYZE === "true" ? (await import("@next/bundle-analyzer")).default({ enabled: true }) : (config) => config;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Builds plain HTML, CSS and JS into the `out` folder. No Node server needed:
  // upload `out` to any host (Netlify, Vercel, Cloudflare Pages, cPanel, nginx, S3...).
  output: "export",
  // /shop becomes /shop/index.html, so every static host serves it without special rules.
  trailingSlash: true,
  reactStrictMode: true,

  // Product photos are loaded straight from the products API's CDN (already WebP),
  // so there is no image server to run.
  images: { unoptimized: true },

  // Strip console.* from production bundles (console.error is kept).
  compiler: {
    removeConsole: { exclude: ["error"] },
  },

  // Cache headers for static files live in public/_headers (Netlify, Cloudflare Pages)
  // and nginx.conf (Docker). Next.js ignores `headers()` in a static export.
};

export default withBundleAnalyzer(nextConfig);
