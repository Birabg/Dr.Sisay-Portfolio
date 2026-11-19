# Doctor portfolio

A one-page personal site for a physician: who he is, where he trained, and what he's doing now.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4. There's no backend and no UI library, so it's fast and simple to host.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Fill in his details

All text is in **`src/content.ts`**. Replace every `[bracketed]` value. A field set to `''` is hidden.

Put `cv.pdf` (a version without personal details) in **`public/`** and the Download CV buttons appear on the next build.

## SEO

- **Set the domain** in `src/site.ts` (`SITE_URL`). It feeds the canonical URL, Open Graph tags, JSON-LD, `robots.txt` and `sitemap.xml`.
- Title, description and structured-data details live in the `seo` block of `src/content.ts`.
- `npm run build` prerenders the page to static HTML (`scripts/prerender.ts`), so crawlers and link previews see every section without JavaScript. The build fails if the heading structure breaks or a file that must never be deployed ends up in `dist/`.
- `npm run og-image` regenerates `public/og-image.jpg` from `content.ts`; `npm run icons` regenerates the favicon set from `public/favicon.svg`.
- Original photos live in `source-images/` (never deployed); only optimised versions go in `public/`.

## Change the look

Colors and fonts are in `src/index.css` under `@theme`. Change `--color-brand-600` and `--color-brand-700` to switch the accent.

## Deploy

1. Push to GitHub.
2. Import the repo on [Vercel](https://vercel.com). It detects Vite automatically.
3. Add a custom domain such as `drfirstname.com`.

## Notes

- Fully responsive, with a mobile menu.
- Accessible: semantic sections, a skip link, keyboard focus styles and AA contrast.
- Scroll animations turn off for users who prefer reduced motion.
- Never add patient photos or identifiable case details.
