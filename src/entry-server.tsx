// Build-time prerender entry (see scripts/prerender.ts): renders the whole page to static HTML.
// renderToString keeps every section inline and in order (no streaming scripts), so crawlers and
// no-JS visitors see all content. Nothing suspends on the server: the splash and the image viewer
// are client-only, and every other component renders synchronously.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
