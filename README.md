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

Put these files in **`public/`**:

| File | What it's for |
| --- | --- |
| `photo.jpg` | Headshot, portrait 4:5 (e.g. 800×1000). Then set `photo: '/photo.jpg'` |
| `cv.pdf` | His CV for the "Download CV" button |
| `og-image.jpg` | 1200×630 preview image shown when the link is shared on Telegram/WhatsApp/LinkedIn |

Also update the `<title>` and meta tags in **`index.html`**.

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
