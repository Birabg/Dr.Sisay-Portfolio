// Step 3 of `npm run build`: turns dist/index.html into a fully rendered page.
//   1. renders the React app to static HTML (dist-ssr/entry-server.js, built in step 2) and puts it
//      inside <div id="root">, so crawlers and link previews read every section without JS;
//   2. adds a Content-Security-Policy <meta> whose script-src hashes the inline script(s) exactly
//      (edit the inline script freely: the hash is recomputed on every build);
//   3. writes dist/404.html;
//   4. checks the result and FAILS the build if something is off (leftover tokens, heading
//      structure, files that must never be deployed).
// Run with Node (types are stripped natively); no dependencies beyond Node.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const SSR = 'dist-ssr'
const fail = (msg: string) => {
  console.error(`\n✗ prerender: ${msg}\n`)
  process.exit(1)
}

// 1. Render the app into the page
const { render, renderSplash } = (await import(pathToFileURL(join(SSR, 'entry-server.js')).href)) as {
  render: () => string
  renderSplash: () => string
}
const app = render()
let html = readFileSync(join(DIST, 'index.html'), 'utf8')
if (!html.includes('<!--app-->')) fail('no <!--app--> placeholder in dist/index.html')
html = html.replace('<!--app-->', app)
// The intro splash is static HTML + CSS (shown and dismissed by the inline script in index.html)
if (!html.includes('<!--splash-->')) fail('no <!--splash--> placeholder in dist/index.html')
html = html.replace('<!--splash-->', renderSplash())

// 1b. Inline the stylesheet (~15 KB compressed): one fewer render-blocking request before first paint.
//     Its font URLs are absolute (/assets/…), so they work unchanged inside the page.
html = html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_, href: string) => {
  const css = readFileSync(join(DIST, href), 'utf8').replace(/<\/style/gi, '<\\/style')
  return `<style>${css}</style>`
})

// 1c. The app bundle goes at the end of <body>: it is deferred anyway (type="module"), and being
//     discovered after the content lets the hero image and fonts load first on slow connections.
const appScript = /\s*(<script type="module"[^>]*src="\/assets\/[^"]+"[^>]*><\/script>)/.exec(html)
if (!appScript) fail('app <script type="module"> not found in dist/index.html')
html = html.replace(appScript[0], '').replace('</body>', `  ${appScript[1]}\n  </body>`)

// 2. CSP for scripts: hashes of the inline scripts (JSON-LD is data, not executed, so it needs none)
const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
)
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`.trim(),
  "style-src 'self' 'unsafe-inline'", // React style attributes (layout values, animation delays)
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
  // frame-ancestors is ignored in a <meta> CSP; it is only set as a header (vercel.json)
].join('; ')
html = html.replace(/(<meta charset="UTF-8" \/>)/i, `$1\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />`)
writeFileSync(join(DIST, 'index.html'), html)

// 3. 404 page at the dist/ root: GitHub Pages (and Vercel) serve it for unknown URLs. Static, no JS.
const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ''
const name = title.split(' — ')[0]
const icons = html.match(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/g)?.join('\n    ') ?? ''
writeFileSync(
  join(DIST, '404.html'),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page not found · ${name}</title>
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="robots" content="noindex" />
    ${icons}
    <style>
      :root { color-scheme: light; }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box;
        background: #f7f9fd; color: #12172b; font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center; }
      main { max-width: 32rem; }
      p.code { margin: 0; font-size: 13px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #1b2a6b; }
      h1 { margin: 12px 0 8px; font-size: clamp(28px, 6vw, 40px); line-height: 1.15; }
      p { margin: 0; color: #3d4459; }
      a { display: inline-block; margin-top: 28px; padding: 12px 22px; border-radius: 999px; background: #1b2a6b; color: #fff;
        text-decoration: none; font-weight: 500; }
      a:hover { background: #121d4d; }
      a:focus-visible { outline: 2px solid #1b2a6b; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <main>
      <p class="code">404</p>
      <h1>This page doesn't exist</h1>
      <p>The link may be broken or the page may have moved.</p>
      <a href="/">Go to ${name}'s homepage</a>
    </main>
  </body>
</html>
`,
)

// 4. Checks
const leftovers = html.match(/__[A-Z_]+__/g)
if (leftovers) fail(`unreplaced build tokens: ${[...new Set(leftovers)].join(', ')}`)
const h1s = html.match(/<h1[\s>]/g)?.length ?? 0
if (h1s !== 1) fail(`expected exactly one <h1>, found ${h1s}`)
// Content must be inline and in order: no streamed boundaries (hidden until a script moves them)
if (/<template|\$RC\(|<div hidden id="S:/.test(app)) fail('React output contains streamed (out-of-order) boundaries: content would be hidden without JS')
// No skipped heading levels (h2 → h4…), in document order
let prev = 1
for (const m of app.matchAll(/<h([1-6])[\s>]/g)) {
  const level = Number(m[1])
  if (level > prev + 1) fail(`heading level skipped: h${prev} → h${level} near "${app.slice(m.index!, m.index! + 80)}"`)
  prev = level
}
for (const id of ['about', 'journey', 'experience', 'practice', 'certifications', 'impact', 'whats-next']) {
  if (!new RegExp(`<section[^>]*id="${id}"[^>]*aria-labelledby=`).test(app)) fail(`section #${id} missing or without aria-labelledby`)
}
// GitHub Pages: the custom domain file and the 404 page must sit at the dist/ root
if (!existsSync(join(DIST, 'CNAME'))) fail('dist/CNAME is missing (public/CNAME holds the custom domain)')
if (!existsSync(join(DIST, '404.html'))) fail('dist/404.html is missing')

// Files that must never be deployed: anything from _excluded/ or source-images/, and raw originals.
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [relative(DIST, join(dir, f))]))
const excluded = [...(existsSync('_excluded') ? readdirSync('_excluded') : []), ...(existsSync('source-images') ? readdirSync('source-images') : [])]
const shipped = files(DIST)
const leaked = shipped.filter((f) => excluded.some((x) => f.endsWith(x)) || /^CERTIFICATES\//i.test(f) || /^\d{15,}\./.test(f))
if (leaked.length) fail(`files that must not be deployed are in dist/: ${leaked.join(', ')}`)

rmSync(SSR, { recursive: true, force: true })
console.log(`✓ prerendered dist/index.html (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB), wrote dist/404.html, CSP with ${hashes.length} script hash(es)`)
