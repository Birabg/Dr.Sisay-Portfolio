import { useEffect, useId, useRef, useState } from 'react'
import { profile, ui } from '../content'
import { navItems } from '../lib/visible'
import Icon from './Icon'

type NavLink = (typeof navItems)[number]
const isPrimary = (l: NavLink) => ui.navPrimary.includes(l.href)
const linkClass = (active: boolean) =>
  `relative inline-block py-1 whitespace-nowrap transition-colors hover:text-brand-600 after:absolute after:-bottom-1.5 after:left-1/2 after:h-1.5 after:w-1.5 after:-translate-x-1/2 after:rounded-full after:bg-brand-600 after:transition-[opacity,scale] after:duration-300 ${
    active ? 'font-medium text-brand-600 after:scale-100 after:opacity-100' : 'after:scale-0 after:opacity-0'
  }`

/** "More ▾" dropdown for the links that don't fit on mid-size screens (1024–1279px). */
function MoreMenu({ items, active }: { items: NavLink[]; active: string | null }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const hasActive = items.some((l) => l.href.slice(1) === active)

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
        button.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close()
    }
    const wide = window.matchMedia('(min-width: 1280px)')
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    wide.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`${linkClass(hasActive)} inline-flex items-center gap-1`}
      >
        {ui.navMore}
        <span className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <Icon name="chevronDown" size={16} strokeWidth={2} />
        </span>
      </button>
      {open && (
        <ul
          id={id}
          className="absolute top-full right-0 z-10 mt-4 min-w-[12rem] rounded-2xl bg-white p-2 shadow-[0_20px_48px_-16px_rgba(27,42,107,0.35)] ring-1 ring-[#E6E9F4]"
        >
          {items.map((l) => {
            const isActive = active === l.href.slice(1)
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 whitespace-nowrap hover:bg-brand-50 hover:text-brand-600 ${
                    isActive ? 'font-medium text-brand-600' : 'text-ink'
                  }`}
                >
                  {l.label}
                  {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />}
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** Scrollspy: the id of the section crossing the middle band of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join(',')
  useEffect(() => {
    const els = key
      .split(',')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    els.forEach((el) => io.observe(el))
    // Above the first section (the hero), nothing is active.
    const hero = document.getElementById('top')
    const heroIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { rootMargin: '-45% 0px -54% 0px' })
    if (hero) heroIo.observe(hero)
    return () => {
      io.disconnect()
      heroIo.disconnect()
    }
  }, [key])
  return active
}

/** True once the hero has scrolled out of view; drives the compact sticky header. */
function useStuck(offset = 80) {
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { rootMargin: `-${offset}px 0px 0px 0px` })
    io.observe(hero)
    return () => io.disconnect()
  }, [offset])
  return stuck
}

/** Thin navy bar at the very top showing how far the page has been read. */
function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (ref.current) ref.current.style.transform = `scaleX(${p})`
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ transform: 'scaleX(0)' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-brand-600"
    />
  )
}

/**
 * Top of the white hero card: name, centred nav, "Get in touch" pill.
 * After the hero, it becomes a compact sticky bar (its in-flow height is kept, so nothing jumps).
 */
export default function Header() {
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const [flowHeight, setFlowHeight] = useState<number>()
  const stuck = useStuck()
  const active = useActiveSection(navItems.map((l) => l.href.slice(1)))

  // Mobile menu closes on Escape, a tap outside the header, scrolling away, or widening to the desktop nav.
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close()
    }
    const startY = window.scrollY
    const onScroll = () => Math.abs(window.scrollY - startY) > 80 && close()
    const wide = window.matchMedia('(min-width: 1024px)')
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('scroll', onScroll, { passive: true })
    wide.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('scroll', onScroll)
      wide.removeEventListener('change', close)
    }
  }, [open])

  // Remember the header's in-flow height while it is in place.
  useEffect(() => {
    const el = headerRef.current
    if (!el || stuck) return
    const ro = new ResizeObserver(() => setFlowHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [stuck])

  return (
    <>
      <ScrollProgress />
      <header ref={headerRef} className="relative px-3 pt-3 sm:px-6 sm:pt-6" style={stuck ? { height: flowHeight } : undefined}>
        <div className={stuck ? 'header-stuck fixed inset-x-0 top-0 z-[60]' : ''}>
          <div
            className={`bg-white ${
              stuck
                ? 'border-b border-[#E6E9F4] px-3 shadow-[0_10px_30px_-14px_rgba(27,42,107,0.3)] sm:px-6'
                : 'rounded-t-[28px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_80px_-20px_rgba(27,42,107,0.18)] sm:rounded-t-[40px]'
            }`}
          >
            <div
              className={`mx-auto flex max-w-[1432px] items-center justify-between gap-4 px-5 sm:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] xl:px-14 ${
                stuck ? 'py-3' : 'py-4 sm:py-6'
              }`}
            >
              <a href="#top" className="justify-self-start font-display text-xl font-semibold whitespace-nowrap text-brand-600 no-underline">
                {profile.name}
              </a>

              {/* Desktop nav: all links from 1280px; on 1024–1279px the secondary ones move under "More". Never wraps. */}
              <nav aria-label="Main" className="hidden lg:block">
                <ul className="flex items-center gap-6 text-[15px] whitespace-nowrap text-ink xl:gap-7 2xl:gap-9">
                  {navItems.map((l) => {
                    const isActive = active === l.href.slice(1)
                    return (
                      <li key={l.href} className={isPrimary(l) ? '' : 'hidden xl:block'}>
                        <a href={l.href} aria-current={isActive ? 'location' : undefined} className={linkClass(isActive)}>
                          {l.label}
                        </a>
                      </li>
                    )
                  })}
                  {navItems.some((l) => !isPrimary(l)) && (
                    <li className="xl:hidden">
                      <MoreMenu items={navItems.filter((l) => !isPrimary(l))} active={active} />
                    </li>
                  )}
                </ul>
              </nav>

              <div className="flex items-center justify-self-end">
                <a
                  href="#whats-next"
                  className="hidden min-h-10 items-center rounded-full bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700 lg:inline-flex"
                >
                  {ui.headerCta}
                </a>
                <button
                  type="button"
                  className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-brand-50 lg:hidden"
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
              <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line lg:hidden">
                <ul className="flex flex-col px-5 py-2">
                  {navItems.map((l) => {
                    const isActive = active === l.href.slice(1)
                    return (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-2 py-3 text-base hover:text-brand-600 ${isActive ? 'font-medium text-brand-600' : 'text-body'}`}
                        >
                          {l.label}
                          {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </header>
    </>
  )
}
