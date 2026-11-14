import { useEffect, useState } from 'react'
import { profile, ui } from '../content'

/** Top of the white hero card: name, centred nav, "Get in touch" pill. */
export default function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="relative px-3 pt-3 sm:px-6 sm:pt-6">
      <div className="rounded-t-[28px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_80px_-20px_rgba(27,42,107,0.18)] sm:rounded-t-[40px]">
        <div className="mx-auto flex max-w-[1432px] items-center justify-between gap-4 px-5 py-4 lg:grid lg:grid-cols-[1fr_auto_1fr] sm:px-10 sm:py-6 xl:px-14">
          <a href="#top" className="justify-self-start font-display text-xl font-semibold whitespace-nowrap text-brand-600 no-underline">
            {profile.name}
          </a>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-6 text-[15px] text-ink xl:gap-9">
              {ui.nav.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="decoration-2 underline-offset-8 transition-colors hover:text-brand-600 hover:underline"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-self-end">
            <a
              href="#contact"
              className="hidden min-h-10 items-center rounded-full bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700 lg:inline-flex"
            >
              {ui.headerCta}
            </a>
            <button
              type="button"
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-brand-50 md:hidden"
              aria-label={open ? ui.menuClose : ui.menuOpen}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line md:hidden">
            <ul className="flex flex-col px-5 py-2">
              {ui.nav.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-3 text-base text-body hover:text-brand-600"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  )
}
