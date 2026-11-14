import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import Journey from './components/Journey'
import Experience from './components/Experience'
import Moments from './components/Moments'
import Now from './components/Now'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { PageSwooshes } from './components/Swooshes'
import ClickRipple from './components/ClickRipple'

export default function App() {
  return (
    <div className="relative isolate overflow-x-clip">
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
        <Moments />
        <Now />
        <Contact />
      </main>
      <Footer />
      <ClickRipple />
    </div>
  )
}
