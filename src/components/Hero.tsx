import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { heroBadges, profile, ui } from '../content'
import { cvHref } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { BandSwooshes } from './Swooshes'

/* ── Quote ─────────────────────────────────────────────── */

function Quote() {
  return (
    <figure>
      <svg width="64" height="50" viewBox="0 0 52 40" className="text-brand-600/20" fill="currentColor" aria-hidden="true">
        <path d="M0 40V24.6C0 10.9 6.6 2.7 19.7 0l2.4 5.2C15 7.6 11.4 12.1 11.1 18.7h9.6V40H0Zm29.3 0V24.6C29.3 10.9 35.9 2.7 49 0l2.4 5.2c-7.1 2.4-10.7 6.9-11 13.5H50V40H29.3Z" />
      </svg>
      <blockquote className="mt-5 text-lg leading-relaxed font-normal text-ink italic">
        <p>{profile.quote}</p>
      </blockquote>
      <figcaption className="mt-6">
        <span aria-hidden="true" className="block h-px w-10 bg-brand-600" />
        <span className="mt-4 block text-sm font-medium text-ink">{profile.quoteAuthor}</span>
      </figcaption>
    </figure>
  )
}

/** Subtitle titles joined by " · ". Short titles stay whole, so a wrapped line breaks after a "·";
 *  long ones (e.g. the full hospital name) wrap normally. */
function SubtitleText({ text }: { text: string }) {
  const parts = text.split(' · ').filter(Boolean)
  return parts.map((part, i) => (
    <Fragment key={part}>
      <span className={part.length <= 40 ? 'whitespace-nowrap' : undefined}>
        {part}
        {i < parts.length - 1 && ' ·'}
      </span>
      {i < parts.length - 1 && ' '}
    </Fragment>
  ))
}

/* ── Entrance ───────────────────────────────────────── */

/** Above-the-fold entrance: a CSS rise (transform only, never hidden), so the
 * headline paints straight away for LCP. Off for reduced motion. */
function Rise({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <div className={`hero-rise ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

/* ── Mouse parallax ────────────────────────────────────── */

/**
 * Writes smoothed cursor position (-1…1) to --px / --py on the element.
 * Layers read them via the .depth-* classes. Desktop mouse only; off for reduced motion.
 */
function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mq = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)',
    )
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0

    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      el.style.setProperty('--px', cx.toFixed(4))
      el.style.setProperty('--py', cy.toFixed(4))
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (mq.matches) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2
        ty = (e.clientY / window.innerHeight - 0.5) * 2
      } else {
        tx = ty = 0
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

/* ── Hero ──────────────────────────────────────────────── */

// Badge positions around the photo (xl+), relative to the full photo box.
const badgePositions = ['top-[23%] left-0', 'top-[64%] -right-[12%]', 'top-[70%] -left-[16%]']

// Rendered photo width per breakpoint (height-driven): matches photoHeight below and the preload in index.html.
const HERO_SIZES = '(min-width: 1024px) 470px, (min-width: 768px) 365px, 292px'

// Photo height per breakpoint. Width follows from the image's aspect ratio.
const photoHeight = 'h-[min(135vw,560px)] md:h-[clamp(520px,64vh,700px)] lg:h-[clamp(560px,86vh,900px)]'

/**
 * Hero: a white card (continuing from the header) sitting on a navy band.
 * The cutout photo is bottom-anchored and runs down to the band's bottom edge,
 * with layered depth behind it and info cards in front.
 * --band is the visible height of the navy band below the card.
 */
export default function Hero() {
  const stackRef = useRef<HTMLDivElement>(null)
  useParallax(stackRef)

  const scrollToAbout = () => document.getElementById('about')?.scrollIntoView({ block: 'start' })

  return (
    <section id="top" aria-labelledby="hero-title" className="px-3 pt-3 sm:px-6 sm:pt-6">
      <div
        ref={stackRef}
        className="relative overflow-hidden rounded-b-[28px] pb-[var(--band)] [clip-path:inset(0_-160px_-200px_-160px)] [--band:96px] sm:rounded-b-[40px] md:[--band:120px] lg:[--band:168px]"
      >
        {/* Navy base: its top is hidden behind the card, so it shows in the card's rounded corners */}
        <div data-nav-dark aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[calc(var(--band)+64px)] bg-brand-600">
          <BandSwooshes />
        </div>

        {/* White card */}
        <div className="relative z-10 rounded-[28px] bg-white pt-[68px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_80px_-20px_rgba(27,42,107,0.18)] sm:rounded-[40px] sm:pt-[72px] lg:pt-[76px]">
          {/* Subtle dot texture, faded out towards the header seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-b-[inherit] tex-dots-hero [mask-image:linear-gradient(to_bottom,transparent,black_35%)]"
          />

          <div className="relative mx-auto grid max-w-[1432px] px-5 sm:px-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:gap-x-8 lg:grid-cols-[minmax(0,46fr)_minmax(0,31fr)_minmax(0,23fr)] lg:grid-rows-[1fr_auto_1fr] lg:gap-x-8 xl:px-14">
            {/* Text */}
            <div className="relative z-20 self-center pt-6 pb-10 @container sm:pt-8 md:col-start-1 md:row-start-1 md:pt-12 md:pb-8 lg:row-start-2 lg:self-start lg:py-8">
              {/* Small italic line, then the page's one h1: his full name + role (navy) */}
              <p className="hero-rise text-base text-muted italic" style={{ animationDelay: '250ms' }}>
                {`${profile.headline} ${profile.headlineAccent}`}
              </p>
              <h1
                id="hero-title"
                className="hero-rise mt-4 font-display text-[clamp(2.25rem,9.5vw,3rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance text-ink md:text-[clamp(2.5rem,5.4vw,3.5rem)] lg:text-[clamp(40px,min(5.6vw,10cqi),92px)] lg:whitespace-nowrap"
                style={{ animationDelay: '330ms' }}
              >
                <span className="block">{`Dr. ${profile.fullName}`}</span>{' '}
                {/* Role a step smaller than the name: "General & Laparoscopic Surgeon" stays on one line from lg */}
                <span className="mt-[0.18em] block text-[0.72em] leading-[1.08] tracking-[-0.02em] text-brand-600 lg:text-[0.66em]">{profile.role}</span>
              </h1>
              {/* The short form of his name that people use */}
              <p className="hero-rise mt-4 text-sm text-muted sm:text-base" style={{ animationDelay: '370ms' }}>
                {`${profile.name} · `}
                <span className="whitespace-nowrap">{profile.role}</span>
              </p>
              {profile.subtitle && (
                <Rise delay={410}>
                  {/* Full version from 480px; the shorter one (hospital acronym) on phones */}
                  <p className="mt-6 max-w-[30rem] text-base leading-relaxed text-muted sm:text-[17px]">
                    {profile.subtitleShort ? (
                      <>
                        <span className="min-[480px]:hidden">
                          <SubtitleText text={profile.subtitleShort} />
                        </span>{' '}
                        <span className="max-[480px]:hidden">
                          <SubtitleText text={profile.subtitle} />
                        </span>
                      </>
                    ) : (
                      <SubtitleText text={profile.subtitle} />
                    )}
                  </p>
                </Rise>
              )}
              <Rise delay={490}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#journey"
                    className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-600 py-2 pr-2 pl-6 text-[15px] font-medium text-white transition-[translate,box-shadow,background-color] duration-300 hover:bg-brand-700 hover:shadow-[0_14px_30px_-10px_rgba(27,42,107,0.6)] motion-safe:hover:-translate-y-0.5"
                  >
                    {ui.heroCta}
                    <span
                      className="grid h-8 w-8 place-items-center rounded-full bg-white/15 transition-[translate] duration-300 motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </a>
                  {cvHref && (
                    <a
                      href={cvHref}
                      download
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-brand-200 bg-white/60 px-6 text-[15px] font-medium text-brand-600 transition-colors hover:border-brand-600"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                      </svg>
                      {ui.heroCvCta}
                    </a>
                  )}
                </div>
              </Rise>
            </div>

            {/* Photo with depth layers; its lower part extends down through the navy band */}
            <div className="relative z-10 flex justify-center self-end pt-4 md:col-start-2 md:row-span-2 md:row-start-1 lg:row-span-3 lg:row-start-1 lg:pt-6">
              <div className="relative flow-root w-fit">
                {/* Back layers, sized against the full photo box (incl. the part in the band) */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 aspect-[718/1380]">
                  {/* 1 · soft glow */}
                  <div className="absolute top-[34%] left-1/2 -mt-[95%] -ml-[95%] aspect-square w-[190%] rounded-full bg-[radial-gradient(closest-side,rgba(184,194,236,0.75),rgba(184,194,236,0.28)_45%,transparent_72%)]" />
                  {/* 3 · outline rings */}
                  <div className="depth-ring absolute top-[40%] left-1/2 -mt-[70%] -ml-[70%] aspect-square w-[140%] rounded-full border border-brand-600/15" />
                  <div className="depth-ring absolute top-[40%] left-1/2 -mt-[79%] -ml-[79%] aspect-square w-[158%]">
                    <div className="anim-spin relative h-full w-full rounded-full border border-brand-600/10">
                      <span className="absolute top-0 left-1/2 -mt-1 -ml-1 h-2 w-2 rounded-full bg-brand-600/45" />
                    </div>
                  </div>
                  {/* 2 · solid circle */}
                  <div className="depth-circle absolute top-[40%] left-1/2 -mt-[61%] -ml-[61%] aspect-square w-[122%]">
                    <div className="anim-circle h-full w-full rounded-full bg-[linear-gradient(180deg,#D9DFF6_0%,#9FAEE6_100%)]" />
                  </div>
                </div>

                {/* Contact shadow on the card / band boundary */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2 -ml-[55%] h-14 w-[110%] translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(18,29,77,0.32),transparent)]"
                />

                {/* 4 · photo */}
                {profile.photo ? (
                  <picture className="contents">
                    <source
                      type="image/avif"
                      srcSet={`${profile.photoAvifMedium} 540w, ${profile.photoAvif} 718w`}
                      sizes={HERO_SIZES}
                    />
                    <source
                      type="image/webp"
                      srcSet={`${profile.photoWebpMedium} 540w, ${profile.photoWebp} 718w`}
                      sizes={HERO_SIZES}
                    />
                  <img
                    src={profile.photo}
                    alt={profile.photoAlt}
                    width={profile.photoWidth}
                    height={profile.photoHeight}
                    fetchPriority="high"
                    decoding="async"
                    className={`depth-photo anim-photo relative -mb-[calc(var(--band)+2px)] block w-auto max-w-none select-none drop-shadow-[0_40px_60px_rgba(27,42,107,0.28)] ${photoHeight}`}
                  />
                  </picture>
                ) : (
                  <div
                    role="img"
                    aria-label="Photo placeholder"
                    className={`relative -mb-[var(--band)] flex aspect-[718/1380] flex-col items-center justify-center gap-3 text-brand-600 ${photoHeight}`}
                  >
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <span className="text-sm font-medium">Add photo in content.ts</span>
                  </div>
                )}

                {/* Floating glass cards (desktop) */}
                {heroBadges.length > 0 && (
                  <ul aria-label={ui.heroBadgesLabel} className="absolute inset-x-0 top-0 hidden aspect-[718/1380] xl:block">
                    {heroBadges.slice(0, 3).map((b, i) => (
                      <li key={`${b.title}-${i}`} className={`depth-badge absolute ${badgePositions[i]}`}>
                        <div className="anim-badge" style={{ '--delay': `${750 + i * 140}ms` } as CSSProperties}>
                          <div
                            className="flex w-max max-w-[16.5rem] items-center gap-3 rounded-2xl border border-white bg-white/75 p-2.5 pr-4 backdrop-blur-md"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
                              <Icon name={b.icon} />
                            </span>
                            <span className="min-w-0 leading-snug">
                              <span className="block text-[15px] font-medium text-ink">{b.title}</span>
                              <span className="block text-sm text-body">{b.text}</span>
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Scroll indicator, centred on the card / band boundary */}
                <button
                  type="button"
                  onClick={scrollToAbout}
                  aria-label={ui.scrollLabel}
                  className="absolute bottom-0 left-[92%] z-30 grid h-12 w-12 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-[0_8px_24px_-8px_rgba(18,29,77,0.45)] ring-1 ring-brand-100 transition-colors hover:bg-brand-50 md:left-[94%] lg:left-[calc(100%+3rem)]"
                >
                  <svg width="18" height="24" viewBox="0 0 18 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="1" y="1" width="16" height="22" rx="8" />
                    <line className="mouse-wheel" x1="9" y1="6" x2="9" y2="10" strokeLinecap="round" strokeWidth="2" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Quote: right column on desktop (top aligned with the headline), under the text on tablet */}
            {profile.quote && (
              <Rise
                className={`relative z-20 hidden pb-14 md:col-start-1 md:row-start-2 md:block md:max-w-sm md:pr-10 lg:col-start-3 lg:pr-0 lg:row-start-2 lg:self-start lg:pb-8 ${
                  profile.role ? 'lg:pt-[calc(2.5rem+2rem)]' : 'lg:pt-8'
                }`}
                delay={570}
              >
                <Quote />
              </Rise>
            )}
          </div>
        </div>
      </div>

      {/* Quote: below the navy band on mobile */}
      {profile.quote && (
        <Reveal className="px-5 pt-10 pb-4 md:hidden" delay={120}>
          <Quote />
        </Reveal>
      )}
    </section>
  )
}
