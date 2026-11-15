import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { SITE_URL as DEFAULT_SITE_URL } from './src/site'
import { about, certifications, contact, issuerNames, organizationLinks, experience, nameWithPostNominals, profile, seo as meta } from './src/content'

// Node APIs without @types/node: reached through globalThis.process.
type NodeProcess = { env: Record<string, string | undefined>; getBuiltinModule?: (id: string) => unknown }
const proc = (globalThis as { process?: NodeProcess }).process
const env = proc?.env ?? {}
const fs = proc?.getBuiltinModule?.('node:fs') as { existsSync(path: string): boolean } | undefined

// "Download CV" appears only once the file is in /public (checked when the build / dev server starts).
const CV_AVAILABLE = !!contact.cv && !!fs?.existsSync(`public${contact.cv}`)

// A SITE_URL env var (if set) overrides src/site.ts, e.g. for a local preview audit.
const SITE_URL = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

const escapeHtml = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** schema.org Person + Physician, built from content.ts. */
function jsonLd() {
  const work = experience.find((e) => e.short === 'NAGHMC')
  const acs = experience.find((e) => e.short === 'ACS')
  const city = profile.location.split(',')[0].trim()
  const address = { '@type': 'PostalAddress', addressLocality: city, addressRegion: 'Oromia', addressCountry: 'ET' }
  const data = {
    '@context': 'https://schema.org',
    '@type': ['Person', 'Physician'],
    '@id': `${SITE_URL}/#person`,
    name: profile.name,
    alternateName: profile.fullName,
    givenName: 'Sisay',
    honorificPrefix: 'Dr.',
    honorificSuffix: profile.postNominals,
    jobTitle: meta.jobTitle,
    description: meta.description,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-image.jpg`,
    address,
    ...(work && {
      worksFor: { '@type': 'Hospital', name: work.org, alternateName: work.short, address },
    }),
    alumniOf: meta.alumniOf.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    ...(acs && { memberOf: { '@type': 'Organization', name: acs.org, ...(acs.url ? { url: acs.url } : {}) } }),
    knowsLanguage: about.languages.map((l) => l.name),
    hasCredential: certifications.map((c) => {
      const issuers = issuerNames(c.issuer)
        .map((name) => ({ '@type': 'Organization', name, ...(organizationLinks[name] && { url: organizationLinks[name] }) }))
      return {
        '@type': 'EducationalOccupationalCredential',
        name: c.title,
        ...(c.acronym !== c.title && { alternateName: c.acronym }),
        credentialCategory: c.featured ? 'Fellowship' : 'Certificate',
        recognizedBy: issuers.length === 1 ? issuers[0] : issuers,
        ...(c.url && { url: c.url }),
      }
    }),
    ...(contact.linkedin && { sameAs: [contact.linkedin] }),
  }
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`

const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>${SITE_URL}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`,
    '</urlset>',
    '',
  ].join('\n')

// Font files worth preloading: the hero headline (Urbanist 300) and body text (Montserrat 400).
// Urbanist 600 is the splash monogram.
const PRELOAD_FONTS = [
  /urbanist-latin-300-normal-[\w-]+\.woff2$/,
  /urbanist-latin-600-normal-[\w-]+\.woff2$/,
  /montserrat-latin-400-normal-[\w-]+\.woff2$/,
]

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
          .replaceAll('__SITE_NAME__', escapeHtml(nameWithPostNominals))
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
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots() })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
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
        } else next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  define: { __CV_AVAILABLE__: JSON.stringify(CV_AVAILABLE) },
})
