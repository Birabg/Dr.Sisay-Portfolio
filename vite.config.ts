import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { SITE_URL as DEFAULT_SITE_URL } from './src/site'
import { contact, profile, seo as meta } from './src/content'
import { structuredData } from './src/lib/structured-data'

// Node APIs without @types/node: reached through globalThis.process.
type NodeProcess = { env: Record<string, string | undefined>; getBuiltinModule?: (id: string) => unknown }
const proc = (globalThis as { process?: NodeProcess }).process
const env = proc?.env ?? {}
const fs = proc?.getBuiltinModule?.('node:fs') as { existsSync(path: string): boolean } | undefined

// "Download CV" appears only once the file is in /public (checked when the build / dev server starts).
const CV_AVAILABLE = !!contact.cv && !!fs?.existsSync(`public${contact.cv}`)

// A SITE_URL env var (if set) overrides src/site.ts, e.g. for a local preview audit.
const SITE_URL = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

// One timestamp for the whole build. The JSON-LD dateModified gets the full ISO 8601 datetime
// (UTC, "Z"; Search Console rejects date-only values there); its date part is the sitemap lastmod
// and the "today" of the prerendered HTML (durations, years in practice, ©).
const BUILD_TIME = new Date().toISOString()
const BUILD_DATE = BUILD_TIME.slice(0, 10)

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const jsonLd = () =>
  JSON.stringify(structuredData({ siteUrl: SITE_URL, buildTime: BUILD_TIME })).replace(/</g, '\\u003c')

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`

const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>${SITE_URL}/</loc><lastmod>${BUILD_DATE}</lastmod></url>`,
    '</urlset>',
    '',
  ].join('\n')

const manifest = () =>
  JSON.stringify(
    {
      name: meta.siteName,
      short_name: profile.shortName,
      description: meta.description,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      lang: 'en',
      theme_color: meta.themeColor,
      background_color: meta.backgroundColor,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  )

// Preloaded font files: the two weights the first screen needs
// (Urbanist 300: headings; Montserrat 400: body text).
const PRELOAD_FONTS = [/urbanist-latin-300-normal-[\w-]+\.woff2$/, /montserrat-latin-400-normal-[\w-]+\.woff2$/]

function seo(): Plugin {
  return {
    name: 'site-seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let out = html
          .replaceAll('__SITE_URL__', SITE_URL)
          .replaceAll('__TITLE__', escapeHtml(meta.title))
          .replaceAll('__DESCRIPTION__', escapeHtml(meta.description))
          .replaceAll('__IMAGE_ALT__', escapeHtml(meta.imageAlt))
          .replaceAll('__SITE_NAME__', escapeHtml(meta.siteName))
          .replaceAll('__AUTHOR__', escapeHtml(`Dr. ${profile.fullName}`))
          .replaceAll('__FIRST_NAME__', escapeHtml(meta.givenName))
          .replaceAll('__LAST_NAME__', escapeHtml(meta.familyName))
          .replaceAll('__THEME_COLOR__', meta.backgroundColor)
          // ?splash=1 (force the intro) only works on the dev server
          .replaceAll('__SPLASH_DEV__', ctx.server ? 'true' : 'false')
          .replace('<!-- JSON-LD -->', `<script type="application/ld+json">${jsonLd()}</script>`)
        const fonts = ctx.bundle ? Object.keys(ctx.bundle).filter((f) => PRELOAD_FONTS.some((re) => re.test(f))) : []
        if (fonts.length) {
          const links = fonts.map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`)
          out = out.replace('</title>', `</title>\n    ${links.join('\n    ')}`)
        }
        return out
      },
    },
    generateBundle() {
      if (this.environment?.config.build.ssr) return // the prerender bundle needs no crawl files
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
      this.emitFile({ type: 'asset', fileName: 'site.webmanifest', source: manifest() })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req as { url?: string }).url
        if (url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain')
          res.end(robots())
        } else if (url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml')
          res.end(sitemap())
        } else if (url === '/site.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json')
          res.end(manifest())
        } else next()
      })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), seo()],
  define: {
    __CV_AVAILABLE__: JSON.stringify(CV_AVAILABLE),
    __BUILD_DATE__: JSON.stringify(BUILD_DATE),
  },
  // The prerender bundle (npm run build, step 2) only needs the code, not /public.
  base: '/', // served from the domain root (sisaygirma.me) on GitHub Pages and Vercel
  build: { copyPublicDir: !isSsrBuild },
}))
