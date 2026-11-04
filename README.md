# Buy & Sell Udaipur

Udaipur property listing portal, built with [Astro](https://astro.build) and deployed on Vercel.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in ./dist
```

## Where things are

- `src/pages/index.astro` – page markup (header, footer, mount point)
- `public/styles.css` – all styles
- `public/app.js` – the app (routing, search, property pages, forms)
- `public/img/` – photos (Unsplash)
- `public/data/listings.json` – the listings shown on the site

## Listings

The site is static. Listings come from `public/data/listings.json`; edit that file
and push to update the site. Forms for posting a property, visit requests and payments
show an "opening soon" message until a backend (e.g. Supabase or Firebase) is connected.

## Deploy

Import this repo at https://vercel.com/new. Vercel detects Astro automatically
(build command `npm run build`, output `dist`). Every push to `main` redeploys.
