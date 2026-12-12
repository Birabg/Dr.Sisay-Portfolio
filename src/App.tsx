import { Suspense } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import CharacterFlight from './components/CharacterFlight'
import About from './components/About'
import Journey from './components/Journey'
import Experience from './components/Experience'
import Practice from './components/Practice'
import Certifications from './components/Certifications'
import Impact from './components/Impact'
import Moments from './components/Moments'
import WhatsNext from './components/WhatsNext'
import { PageSwooshes } from './components/Swooshes'

export default function App() {
  return (
    <>
      {/* data-page: made inert + aria-hidden by the splash (index.html) while it covers the page */}
      <div data-page className="relative isolate overflow-x-clip">
        <PageSwooshes />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">
          <Hero />
          {/* Each chapter is its own hydration unit: React hydrates them one by one and yields to
              the browser in between (short tasks instead of one long one). Nothing here suspends,
              so the prerendered HTML is shown as is; the fallbacks are never used. */}
          <Suspense fallback={null}><About /></Suspense>
          <Suspense fallback={null}><Journey /></Suspense>
          <Suspense fallback={null}><Experience /></Suspense>
          <Suspense fallback={null}><Practice /></Suspense>
          <Suspense fallback={null}><Certifications /></Suspense>
          <Suspense fallback={null}><Impact /></Suspense>
          <Suspense fallback={null}><Moments /></Suspense>
        </main>
        <CharacterFlight />
        {/* Closing chapter: now → next → contact, with the site footer at its bottom */}
        <Suspense fallback={null}><WhatsNext /></Suspense>
      </div>
    </>
  )
}
