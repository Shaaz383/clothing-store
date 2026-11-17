# Clothing Store

Premium Next.js 15 clothing store. Real products and photos come from a products API, and the site is exported as plain static files that run on any host.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # makes the `out` folder (the whole website)
npm start          # preview `out` locally
```

## Deploy (anywhere)

`npm run build` creates the **`out`** folder. Upload it to any host.

| Host | What to do |
|---|---|
| Netlify | Connect the repo. `netlify.toml` already has the build command and publish folder `out`. |
| Vercel / Cloudflare Pages | Build command `npm run build`, output folder `out`. |
| cPanel / any hosting | Upload the contents of `out` to `public_html`. |
| Docker / nginx | `docker build -t clothing-store . && docker run -p 8080:80 clothing-store` |

Set `NEXT_PUBLIC_SITE_URL` to your real address before building (used for SEO links).
The API is called while building, so **redeploy to refresh products and prices**.

## Products and collections

- Products come from DummyJSON (`data/clothing-snapshot.json` is a bundled copy used if the API is down during a build).
- Use your own API with the same JSON shape: set `PRODUCTS_API_URL`. Prices are converted from USD with `USD_TO_INR` (default 88).
- `data/collections.ts`: edit the Winter / Summer / Casual / Party / Accessories text and colours, and list product ids per collection in `pick`. Products not listed are placed by keywords.
- `lib/catalog.ts`: which API categories are loaded, sizes, price conversion.
- `data/site.ts`: store name, phone, WhatsApp number, delivery rules, coupons, marquee words and numbers.

Run `npm run assets` after changing the name in `data/site.ts` to refresh logo, share image and icons.

## Notes

- The sample API's catalogue is small (about 30 clothing and accessory items) and has no size or colour options, so standard sizes are added. For a real store, point `PRODUCTS_API_URL` at your own product feed.
- Checkout is a demo until you connect payments (`site.shopping.demo` in `data/site.ts`).
- Animations respect "reduced motion"; the custom cursor only shows with a mouse.
