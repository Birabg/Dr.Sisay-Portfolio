import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { profile, ui } from '../content'
import { navItems } from '../lib/visible'
import Icon from './Icon'

// useLayoutEffect warns during the prerender (renderToString); it only matters in the browser.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type NavLink = (typeof navItems)[number]
const idOf = (l: NavLink) => l.href.slice(1)

// The "Get in touch" button already leads to the contact section, so its plain link is left out of the
// header (one way to contact, not two side by side).
const CTA_HREF = '#whats-next'
const links = navItems.filter((l) => l.href !== CTA_HREF)
const primary = links.filter((l) => ui.navPrimary.includes(l.href))
const more = links.filter((l) => !ui.navPrimary.includes(l.href))
const MORE_KEY = '__more'

// "Dr. Sisay G. Feyisa" over "General & Laparoscopic Surgeon"
const BRAND_NAME = profile.name
const BRAND_ROLE = profile.role

const FOCUSABLE = 'a[href], button:not([disabled])'
const SOLID_AFTER = 16 // px scrolled before the bar turns solid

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

/** Scroll position flags: `solid` once the page has scrolled a little; `hidden` while scrolling down past the hero. */
function useScrollState(pauseHiding: boolean) {
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let lastY = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      setSolid(y > SOLID_AFTER)
      if (pauseHiding) setHidden(false)
      else {
        const hero = document.getElementById('top')
        const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - 120 : 400
        if (y < heroEnd) setHidden(false)
        else if (y > lastY + 4) setHidden(true)
        else if (y < lastY - 4) setHidden(false)
      }
      if (Math.abs(y - lastY) > 4) lastY = y
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [pauseHiding])
  return { solid, hidden }
}

function Brand() {
  return (
    <a href="#top" aria-label={`Dr. ${profile.fullName}, home`} className="group flex min-w-0 flex-col no-underline">
      <span className="truncate font-display text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink transition-colors group-hover:text-brand-600 sm:text-[18px]">
        {BRAND_NAME}
      </span>
      <span className="mt-0.5 truncate text-[12px] leading-tight text-muted sm:text-[12.5px]">{BRAND_ROLE}</span>
    </a>
  )
}

const linkBase =
  'relative z-10 inline-flex items-center px-3 py-2 text-[15px] leading-5 font-medium whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none xl:px-3.5'
const linkTone = (active: boolean) => (active ? 'text-ink' : 'text-[#5A6180] hover:text-ink')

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
        className={`${linkBase} ${linkTone(hasActive || open)} gap-1`}
      >
        {ui.navMore}
        {hasActive && <span className="sr-only">{` (${more.find((l) => idOf(l) === active)?.label}, current section)`}</span>}
        <span aria-hidden="true" className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <Icon name="chevronDown" size={15} strokeWidth={2} />
        </span>
      </button>
      <div
        id={id}
        hidden={!open}
        className="menu-drop absolute top-full right-0 mt-3 min-w-[14rem] rounded-2xl border border-line bg-white p-1.5 shadow-[0_24px_48px_-24px_rgba(27,42,107,0.28)]"
      >
        <ul ref={list}>
          {more.map((l) => {
            const isActive = active === idOf(l)
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium whitespace-nowrap transition-colors hover:bg-page hover:text-ink ${
                    isActive ? 'text-brand-600' : 'text-[#5A6180]'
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

/** Desktop links with a thin navy underline under the current section, sliding from link to link. */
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
      // Underline spans the text only (the link's horizontal padding is left out)
      const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0
      const left = el.getBoundingClientRect().left - list.getBoundingClientRect().left - list.clientLeft + pad
      ind.style.width = `${el.offsetWidth - pad * 2}px`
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
          className="absolute bottom-0 left-0 h-[2px] rounded-full bg-brand-600 transition-[transform,width,opacity] duration-300 ease-out motion-reduce:transition-none"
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
 * Site header. At the top of the page it sits, transparent, in the hero card's top band, lined up with the
 * hero text. Once the page scrolls it becomes a full-width white bar with a hairline underneath.
 * Desktop: name + role · section links (+ "More") · "Get in touch". Phones/tablets: name + role · "Menu",
 * which opens a full-height sheet with every section.
 * Slides out of view while scrolling down past the hero; any scroll up (or keyboard focus) brings it back.
 */
export default function Header() {
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const active = useActiveSection(navItems.map(idOf))
  const scroll = useScrollState(open || moreOpen)
  const hidden = scroll.hidden && !focusWithin
  const solid = scroll.solid || open

  const unlockScroll = () => {
    document.documentElement.style.overflow = ''
  }

  // Mobile menu: focus trapped inside the header, Esc / widening to desktop close it, page scroll locked.
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    sheetRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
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
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => close(false)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      html.style.overflow = ''
      document.removeEventListener('keydown', onKey)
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
      className={`fixed z-[60] transition-[top,left,right,transform] duration-300 ease-out motion-reduce:transition-none ${
        solid ? 'inset-x-0 top-0' : 'inset-x-3 top-3 sm:inset-x-6 sm:top-6'
      } ${hidden ? '-translate-y-[calc(100%+24px)]' : ''}`}
    >
      {/* Bar surface on its own layer: a blur on an ancestor would turn the dropdown and the sheet see-through */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b transition-[background-color,border-color,opacity] duration-300 motion-reduce:transition-none ${
          open
            ? 'border-line bg-white'
            : solid
              ? 'border-line bg-white/90 backdrop-blur-xl backdrop-saturate-150'
              : 'border-transparent bg-transparent opacity-0'
        }`}
      />
      <div
        className={`relative mx-auto flex max-w-[1432px] items-center gap-4 px-5 transition-[height] duration-300 motion-reduce:transition-none sm:px-10 lg:gap-6 xl:px-14 ${
          solid ? 'h-16 sm:h-[68px]' : 'h-[68px] sm:h-[72px] lg:h-[76px]'
        }`}
      >
        <Brand />

        <div className="ml-auto flex items-center gap-4 lg:gap-6">
          <DesktopNav active={active} onMoreOpenChange={setMoreOpen} />
          <span aria-hidden="true" className="hidden h-5 w-px bg-line lg:block" />
          <a
            href={CTA_HREF}
            className="hidden h-11 items-center gap-1.5 rounded-full bg-brand-600 pr-4 pl-5 text-[14.5px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-700 lg:inline-flex"
          >
            {ui.headerCta}
            <Icon name="arrowUpRight" size={16} strokeWidth={2} />
          </a>

          <button
            ref={menuButton}
            type="button"
            className="inline-flex h-10 items-center gap-2.5 rounded-full border border-line bg-white/70 pr-3.5 pl-4 text-[14px] font-medium text-ink transition-colors hover:border-brand-600/30 lg:hidden"
            aria-label={open ? ui.menuClose : ui.menuOpen}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true">{open ? ui.menuCloseShort : ui.menuShort}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M2 5.5h12M2 10.5h12" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Phone / tablet: full-height sheet under the bar */}
      <div
        ref={sheetRef}
        id="mobile-nav"
        hidden={!open}
        className="menu-drop absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-t border-line bg-white lg:hidden"
      >
        <nav aria-label="Mobile" className="mx-auto max-w-[1432px] px-5 pt-2 pb-8 sm:px-10">
          <ol>
            {links.map((l, i) => {
              const isActive = active === idOf(l)
              return (
                <li key={l.href} className="border-b border-line">
                  <a
                    href={l.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={followLink}
                    className="group flex items-baseline gap-4 py-4"
                  >
                    <span aria-hidden="true" className="w-6 shrink-0 font-display text-[13px] font-semibold text-brand-600 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-display text-[26px] leading-tight transition-colors group-hover:text-brand-600 ${
                        isActive ? 'font-medium text-brand-600' : 'text-ink'
                      }`}
                    >
                      {l.label}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
          <a
            href={CTA_HREF}
            onClick={followLink}
            className="mt-8 flex h-14 items-center justify-center gap-2 rounded-full bg-brand-600 text-[16px] font-medium text-white transition-colors hover:bg-brand-700"
          >
            {ui.headerCta}
            <Icon name="arrowUpRight" size={18} strokeWidth={2} />
          </a>
        </nav>
      </div>
    </header>
  )
}
