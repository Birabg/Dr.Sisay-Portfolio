import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Self-hosted fonts (Latin only, font-display: swap)
import '@fontsource/urbanist/latin-300.css'
import '@fontsource/urbanist/latin-400.css'
import '@fontsource/urbanist/latin-500.css'
import '@fontsource/urbanist/latin-600.css'
import '@fontsource/montserrat/latin-400.css'
import '@fontsource/montserrat/latin-500.css'
import '@fontsource/montserrat/latin-400-italic.css'
import './index.css'
import App from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Dev server only: the splash markup is normally prerendered into the page at build time.
if (import.meta.env.DEV && document.documentElement.classList.contains('splash-on') && !document.getElementById('splash-pre')) {
  const [{ renderToStaticMarkup }, { default: SplashScreen }] = await Promise.all([import('react-dom/server'), import('./components/Splash')])
  document.body.insertAdjacentHTML('afterbegin', renderToStaticMarkup(<SplashScreen />))
}

// Production: the HTML is prerendered at build time, so React hydrates it.
// Dev server: the page is empty, so it renders from scratch.
const start = () => (root.firstElementChild ? hydrateRoot(root, app) : createRoot(root).render(app))

// While the intro splash draws its ECG line (the first ~1.4s, a main-thread animation), hold the
// hydration (one long task) so the line stays smooth; the page is covered and inert until then anyway.
// The rest of the splash is opacity/transform only, which keeps running during hydration.
const splashT0 = (window as Window & { __splashT0?: number }).__splashT0
const wait = document.documentElement.classList.contains('splash-pending') && splashT0 !== undefined ? splashT0 + 1450 - performance.now() : 0
if (wait > 0) setTimeout(start, wait)
else start()
