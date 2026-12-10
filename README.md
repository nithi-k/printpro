# PrintPro Shop — Rock Alarm 2027

Online store for Rock Alarm 2027 merch (pre-order 25.12.2026, festival 06.02.2027).
Site theme = PrintPro brand (black / purple). Rock Alarm 2027 artwork is used only for
collection content (collection banner, hero slides, tiles).
Layout modelled on insomniacshop.com: fixed left sidebar, countdown bar, hero slideshow,
scrolling text bar, 2-column tile grid, collection and product pages, cart drawer.

**Stack:** Next.js 15 (static export) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Zustand

## Run

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static site in ./out
```

## Deploy

Push to GitHub → import the repo on **Vercel** → Deploy. No settings needed.
(It is a static export, so Netlify, Cloudflare Pages or GitHub Pages work too — upload `out/`.)

## Edit

| What | Where |
|---|---|
| Products, prices, sizes, dates | `lib/catalog.ts` |
| Product photos | `public/images/products/` (one square JPG per product) |
| Collection artwork (key visual, RA wordmark) | `public/images/` + `COLLECTION` in `lib/catalog.ts` |
| PrintPro logo | `public/images/printpro-logo.png` |
| Brand colours (purple, collection teal/red) | `app/globals.css` (`@theme`) |
| Sidebar, countdown bar, cart, popups | `components/Shell.tsx` |
| Home slideshow, text bar, tiles | `components/Home.tsx` |
| Collection page | `components/CollectionView.tsx` |
| Product page | `components/ProductView.tsx` |
| B2B merch-production page (`/merch-production`) | `app/merch-production/page.tsx`, copy in `lib/b2b.ts` |
| Quote form (email / LINE, no backend) | `components/QuoteForm.tsx` |

## Placeholders to confirm before launch

- Prices (copied from 2026), size chart, free shipping over ฿1,500, 10% subscribe offer
- Checkout button is not wired — connect Omise (PromptPay / cards) for pre-order
- Subscribe form doesn't send anywhere yet
- **Mockup:** product photos are the Rock Alarm 2026 range (V3 not included — no photo). Replace with the 2027 range when ready
