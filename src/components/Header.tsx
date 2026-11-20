import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { profile, ui } from '../content'
import { navItems } from '../lib/visible'
import Icon from './Icon'

// useLayoutEffect warns during the prerender (renderToString); it only matters in the browser.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type NavLink = (typeof navItems)[number]
const idOf = (l: NavLink) => l.href.slice(1)
const primary = navItems.filter((l) => ui.navPrimary.includes(l.href))
const more = navItems.filter((l) => !ui.navPrimary.includes(l.href))
const MORE_KEY = '__more'

// "SG": same monogram as the intro splash
const initials = profile.name
  .replace(/^Dr\.?\s+/i, '')
  .split(/\s+/)
  .map((w) => w[0])
  .join('')
  .slice(0, 2)
  .toUpperCase()

// Glass surface shared by the pill, the "More" card and the mobile menu card. It sits on its own layer
// (never on an ancestor of another glass surface), so every backdrop-filter blurs the page behind it.
const GLASS =
  'border border-[rgba(27,42,107,0.08)] shadow-[0_1px_2px_rgba(27,42,107,0.06),0_12px_32px_-12px_rgba(27,42,107,0.25)] backdrop-blur-[16px] backdrop-saturate-[1.4]'
// Menu cards hold a list of links over any part of the page: nearly opaque so they always read cleanly.
const CARD = `${GLASS} bg-white/[0.97]`
const FOCUSABLE = 'a[href], button:not([disabled])'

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

/** Hide-on-scroll: hidden while scrolling down past the hero, shown again on any scroll up. */
function useHiddenOnScroll(paused: boolean) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (paused) {
      setHidden(false)
      return
    }
    let lastY = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      const hero = document.getElementById('top')
      const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - 120 : 400
      if (y < heroEnd) setHidden(false)
      else if (y > lastY + 4) setHidden(true)
      else if (y < lastY - 4) setHidden(false)
      if (Math.abs(y - lastY) > 4) lastY = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [paused])
  return hidden
}

/** True while the pill floats over a navy surface ([data-nav-dark]); the pill then turns (almost) solid white. */
function useOverDark() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-nav-dark]')]
    let raf = 0
    const update = () => {
      raf = 0
      const y = 40 // the pill's vertical middle
      setDark(els.some((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= y && r.bottom >= y
      }))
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
  return dark
}

/** 2px navy reading-progress line along the pill's bottom edge (clipped by its radius). */
function ScrollProgress() {
  const ref = useRef<HTMLSpanElement>(null)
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
  return <span ref={ref} style={{ transform: 'scaleX(0)' }} className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-600" />
}

function Logo() {
  return (
    <a
      href="#top"
      aria-label={`Dr. ${profile.fullName} — home`}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 font-display text-[17px] font-semibold tracking-[0.04em] text-white no-underline transition-colors hover:bg-brand-700"
    >
      <span aria-hidden="true">{initials}</span>
    </a>
  )
}

const linkBase =
  'relative z-10 inline-flex items-center rounded-xl px-4 py-2.5 text-[15px] leading-5 font-medium whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none'
const linkTone = (active: boolean) => (active ? 'text-brand-600' : 'text-[#2A3150] hover:text-brand-600')

/** "More ▾": a menu-button dropdown for the secondary sections. */
function MoreMenu({ active, onOpenChange }: { active: string | null; onOpenChange: (open: boolean) => void }) {
  const [open, setOpenState] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const focusOnOpen = useRef<'first' | 'last' | null>(null)
  const hasActive = more.some((l) => idOf(l) === active)

  const setOpen = useCallback(
    (v: boolean) => {
      setOpenState(v)
      onOpenChange(v)
    },
    [onOpenChange],
  )
  const items = () => [...(list.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])]

  useEffect(() => {
    if (!open) return
    if (focusOnOpen.current) {
      const all = items()
      ;(focusOnOpen.current === 'first' ? all[0] : all.at(-1))?.focus()
      focusOnOpen.current = null
    }
    const onPointer = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    const onFocus = (e: FocusEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open, setOpen])

  const onKeyDown = (e: ReactKeyboardEvent) => {
    const all = items()
    const i = all.indexOf(document.activeElement as HTMLAnchorElement)
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
      button.current?.focus()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const down = e.key === 'ArrowDown'
      if (!open) {
        focusOnOpen.current = down ? 'first' : 'last'
        setOpen(true)
      } else all[(i + (down ? 1 : -1) + all.length) % all.length]?.focus()
    } else if (open && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      ;(e.key === 'Home' ? all[0] : all.at(-1))?.focus()
    }
  }

  return (
    <div ref={wrap} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        data-key={MORE_KEY}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={`${linkBase} ${linkTone(hasActive)} gap-1`}
      >
        {ui.navMore}
        {hasActive && <span className="sr-only">{` (${more.find((l) => idOf(l) === active)?.label}, current section)`}</span>}
        <span aria-hidden="true" className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <Icon name="chevronDown" size={16} strokeWidth={2} />
        </span>
      </button>
      <div id={id} hidden={!open} className="absolute top-full right-0 mt-3 min-w-[13rem]">
        <div aria-hidden="true" className={`absolute inset-0 rounded-[20px] ${CARD}`} />
        <ul ref={list} className="relative p-2">
          {more.map((l) => {
            const isActive = active === idOf(l)
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-[15px] font-medium whitespace-nowrap transition-colors hover:bg-brand-50 hover:text-brand-600 ${
                    isActive ? 'bg-brand-50 text-brand-600' : 'text-[#2A3150]'
                  }`}
                >
                  {l.label}
                  {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/** Desktop links with one soft pill behind the active one that slides from link to link. */
function DesktopNav({ active, onMoreOpenChange }: { active: string | null; onMoreOpenChange: (open: boolean) => void }) {
  const listRef = useRef<HTMLUListElement>(null)
  const indRef = useRef<HTMLSpanElement>(null)
  const key = active === null ? null : more.some((l) => idOf(l) === active) ? MORE_KEY : active

  useIsoLayoutEffect(() => {
    const list = listRef.current
    const ind = indRef.current
    if (!list || !ind) return
    const place = () => {
      const el = key ? list.querySelector<HTMLElement>(`[data-key="${key}"]`) : null
      if (!el) {
        ind.style.opacity = '0'
        return
      }
      const fromHidden = ind.style.opacity !== '1'
      if (fromHidden) ind.style.transition = 'none' // appear in place, then slide from there on
      // Measured against the list (not offsetLeft: "More" sits inside its own positioned wrapper)
      const left = el.getBoundingClientRect().left - list.getBoundingClientRect().left - list.clientLeft
      ind.style.width = `${el.offsetWidth}px`
      ind.style.transform = `translateX(${Math.round(left)}px)`
      ind.style.opacity = '1'
      if (fromHidden) {
        void ind.offsetWidth
        ind.style.transition = ''
      }
    }
    place()
    const ro = new ResizeObserver(place) // fonts loading, window resizing
    ro.observe(list)
    return () => ro.disconnect()
  }, [key])

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul ref={listRef} className="relative flex items-center">
        <span
          ref={indRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="absolute top-0 bottom-0 left-0 rounded-xl bg-[#EEF2FB] transition-[transform,width,opacity] duration-300 ease-in-out motion-reduce:transition-none"
        />
        {primary.map((l) => {
          const isActive = active === idOf(l)
          return (
            <li key={l.href}>
              <a href={l.href} data-key={idOf(l)} aria-current={isActive ? 'location' : undefined} className={`${linkBase} ${linkTone(isActive)}`}>
                {l.label}
              </a>
            </li>
          )
        })}
        {more.length > 0 && (
          <li>
            <MoreMenu active={active} onOpenChange={onMoreOpenChange} />
          </li>
        )}
      </ul>
    </nav>
  )
}

/**
 * Floating pill navigation, fixed below the top edge. Desktop: logo · links (+ "More") · "Get in touch".
 * Phones/tablets: logo · menu button, opening a glass card with every section.
 * Slides out of view while scrolling down past the hero; any scroll up (or keyboard focus) brings it back.
 */
export default function Header() {
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const active = useActiveSection(navItems.map(idOf))
  const hidden = useHiddenOnScroll(open || moreOpen) && !focusWithin
  const overDark = useOverDark()

  const unlockScroll = () => {
    document.documentElement.style.overflow = ''
  }

  // Mobile menu: focus trapped inside the header, Esc / outside tap / widening to desktop close it, page scroll locked.
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    cardRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    const close = (refocus: boolean) => {
      setOpen(false)
      if (refocus) menuButton.current?.focus()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close(true)
      } else if (e.key === 'Tab' && headerRef.current) {
        const all = [...headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
        const first = all[0]
        const last = all.at(-1)
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    const onPointer = (e: PointerEvent) => !headerRef.current?.contains(e.target as Node) && close(false)
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => close(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    wide.addEventListener('change', onWide)
    return () => {
      html.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  // A link in the mobile menu: unlock scrolling before the browser follows the anchor.
  const followLink = () => {
    unlockScroll()
    setOpen(false)
  }

  return (
    <header
      ref={headerRef}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocusWithin(false)}
      className={`pointer-events-none fixed inset-x-3 top-3 z-[60] flex justify-center transition-transform duration-300 ease-out motion-reduce:transition-none lg:inset-x-6 lg:top-4 ${
        hidden ? '-translate-y-[calc(100%+24px)]' : ''
      }`}
    >
      <div className="pointer-events-auto relative w-full lg:w-auto lg:max-w-[920px]">
        {/* Glass layer (with the progress line clipped to its radius) */}
        <div aria-hidden="true" className={`absolute inset-0 overflow-hidden rounded-[20px] transition-colors duration-300 motion-reduce:transition-none ${GLASS} ${overDark ? 'bg-white/[0.97]' : 'bg-white/85'}`}>
          <ScrollProgress />
        </div>

        <div className="relative flex items-center justify-between gap-2 p-1.5 lg:justify-start lg:p-2">
          <Logo />
          <div className="lg:mx-2">
            <DesktopNav active={active} onMoreOpenChange={setMoreOpen} />
          </div>
          <a
            href="#whats-next"
            className="hidden h-10 items-center rounded-xl bg-brand-600 px-5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-700 lg:inline-flex"
          >
            {ui.headerCta}
          </a>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink transition-colors hover:bg-brand-50 lg:hidden"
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

        {/* Mobile / tablet menu card */}
        <div ref={cardRef} id="mobile-nav" hidden={!open} className="menu-drop absolute inset-x-0 top-full mt-2 lg:hidden">
          <div aria-hidden="true" className={`absolute inset-0 rounded-[20px] ${CARD}`} />
          <nav aria-label="Mobile" className="relative max-h-[calc(100dvh-96px)] overflow-y-auto overscroll-contain p-2">
            <ul>
              {navItems.map((l) => {
                const isActive = active === idOf(l)
                return (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={followLink}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors hover:bg-brand-50 hover:text-brand-600 ${
                        isActive ? 'bg-[#EEF2FB] text-brand-600' : 'text-[#2A3150]'
                      }`}
                    >
                      {l.label}
                      {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />}
                    </a>
                  </li>
                )
              })}
            </ul>
            <a
              href="#whats-next"
              onClick={followLink}
              className="mt-2 flex h-12 items-center justify-center rounded-xl bg-brand-600 text-[15px] font-medium text-white transition-colors hover:bg-brand-700"
            >
              {ui.headerCta}
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}
