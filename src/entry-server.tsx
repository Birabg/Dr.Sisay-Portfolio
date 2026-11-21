// Build-time prerender entry (see scripts/prerender.ts): renders the whole page to static HTML.
// renderToString keeps every section inline and in order (no streaming scripts), so crawlers and
// no-JS visitors see all content. Nothing suspends on the server: the image viewer is client-only,
// and every other component renders synchronously.
import { StrictMode } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import App from './App'
import SplashScreen from './components/Splash'

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

/** The intro splash: static markup, run by the inline script in index.html (no React on the client). */
export function renderSplash(): string {
  return renderToStaticMarkup(<SplashScreen />)
}
