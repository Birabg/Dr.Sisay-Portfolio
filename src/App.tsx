import { useCallback, useEffect, useState } from 'react'
import Splash from './components/Splash'
import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import Journey from './components/Journey'
import Experience from './components/Experience'
import Certifications from './components/Certifications'
import Impact from './components/Impact'
import Moments from './components/Moments'
import Now from './components/Now'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { PageSwooshes } from './components/Swooshes'

/**
 * Intro splash, if the inline script in index.html decided to show it (before first paint).
 * Its own small component, so unmounting it never re-renders the page.
 */
function SplashGate() {
  const [show, setShow] = useState(() => document.documentElement.classList.contains('splash-pending'))
  const done = useCallback(() => setShow(false), [])
  useEffect(() => {
    if (!show) document.getElementById('splash-pre')?.remove()
  }, [show])
  return show ? <Splash onDone={done} /> : null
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
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">
          <Hero />
          <About />
          <Journey />
          <Experience />
          <Certifications />
          <Impact />
          <Moments />
          <Now />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
