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

// Production: the HTML is prerendered at build time, so React hydrates it.
// Dev server: the page is empty, so it renders from scratch.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
