import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import Journey from './components/Journey'
import Experience from './components/Experience'
import Certifications from './components/Certifications'
import Impact from './components/Impact'
import Moments from './components/Moments'
import WhatsNext from './components/WhatsNext'
import { PageSwooshes } from './components/Swooshes'

// Client-only and first-visit-only: its code is a separate chunk.
const Splash = lazy(() => import('./components/Splash'))

/**
 * Intro splash, if the inline script in index.html decided to show it (before first paint).
 * Never part of the prerendered HTML: it is switched on after hydration (the inline
 * #splash-pre screen covers the page until then). Its own small component, so unmounting
 * it never re-renders the page.
 */
function SplashGate() {
  const [show, setShow] = useState(false)
  const [checked, setChecked] = useState(false)
  const done = useCallback(() => setShow(false), [])
  useLayoutEffect(() => {
    setShow(document.documentElement.classList.contains('splash-pending'))
    setChecked(true)
  }, [])
  useEffect(() => {
    if (checked && !show) document.getElementById('splash-pre')?.remove()
  }, [checked, show])
  return show ? (
    <Suspense fallback={null}>
      <Splash onDone={done} />
    </Suspense>
  ) : null
}

export default function App() {
  return (
    <>
      <SplashGate />
      {/* data-page: made inert + aria-hidden by the splash while it covers the page */}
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
          <Suspense fallback={null}><Certifications /></Suspense>
          <Suspense fallback={null}><Impact /></Suspense>
          <Suspense fallback={null}><Moments /></Suspense>
        </main>
        {/* Closing chapter: now → next → contact, with the site footer at its bottom */}
        <Suspense fallback={null}><WhatsNext /></Suspense>
      </div>
    </>
  )
}
