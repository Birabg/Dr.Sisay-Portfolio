import { useEffect, useRef, useState } from 'react'
import { mod, useCarousel } from '../hooks/useCarousel'
import Icon from './Icon'
import Lightbox from './LazyLightbox'

export type CarouselItem = {
  src: string // WebP, full size
  srcSmall?: string // WebP, ~480px wide
  srcMedium?: string // WebP, ~640px wide
  fallback?: string // JPEG/PNG for browsers without WebP
  width: number
  height: number
  alt: string
  title: string
  caption: string
  date: string
  /** CSS object-position used when the frame crops the photo (default: top centre). */
  focus?: string
  /** Extra class for unfilled placeholder content (dev only). */
  markClass?: string
  dateMarkClass?: string
  showDate?: boolean
}

export type CarouselLabels = {
  label: string
  prev: string
  next: string
  pause: string
  play: string
  open: string
  close: string
  slide: string
  of: string
}

const AUTOPLAY_MS = 5000
const pad = (n: number) => String(n).padStart(2, '0')
const isPortrait = (item: CarouselItem) => item.height > item.width

/** WebP srcset from the available widths (small / medium / full). */
const srcSetOf = (item: CarouselItem) =>
  item.srcSmall
    ? [`${item.srcSmall} 480w`, item.srcMedium && `${item.srcMedium} 640w`, `${item.src} ${item.width}w`].filter(Boolean).join(', ')
    : undefined

export function Picture({
  item,
  eager = false,
  fit = 'cover',
  sizes,
}: {
  item: CarouselItem
  eager?: boolean
  /** cover: fills the frame (cropped at `focus`); inside: whole photo inside the frame; contain: lightbox */
  fit?: 'cover' | 'inside' | 'contain'
  sizes: string
}) {
  const webpSet = srcSetOf(item) ?? item.src
  const fitClass = {
    cover: 'h-full w-full object-cover object-top select-none',
    inside: 'relative h-full w-full object-contain select-none',
    contain: 'h-auto max-h-[72vh] w-auto max-w-full rounded-2xl object-contain',
  }[fit]
  return (
    <picture>
      <source type="image/webp" srcSet={webpSet} sizes={sizes} />
      <img
        src={item.fallback ?? item.src}
        width={item.width}
        height={item.height}
        alt={item.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        style={fit === 'cover' && item.focus ? { objectPosition: item.focus } : undefined}
        className={fitClass}
      />
    </picture>
  )
}

const roundBtn =
  'grid h-10 w-10 shrink-0 place-items-center rounded-full border-[1.5px] border-white/70 text-white transition-colors hover:bg-white hover:text-brand-600 sm:h-12 sm:w-12'

/**
 * Gallery viewer: one large photo that crossfades (with a slow settle-in zoom), the caption and
 * controls beside it, and a filmstrip of every photo underneath to jump straight to any of them.
 */
export default function Carousel({ items, labels }: { items: CarouselItem[]; labels: CarouselLabels }) {
  const count = items.length
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const c = useCarousel(count, { held: lightboxOpen, loop: true })
  const { index } = c

  // Photos are mounted once first needed (current ± 1), then kept, so every change can crossfade.
  const [seen, setSeen] = useState(() => new Set([0, 1, count - 1]))
  useEffect(() => {
    if (!count) return
    const want = [index, mod(index + 1, count), mod(index - 1, count)]
    setSeen((s) => (want.every((i) => s.has(i)) ? s : new Set([...s, ...want])))
  }, [index, count])

  // Keep the active thumbnail in view (scrolls the filmstrip only, never the page)
  const railRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const rail = railRef.current
    const thumb = rail?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!rail || !thumb) return
    const left = thumb.offsetLeft - rail.clientWidth / 2 + thumb.offsetWidth / 2
    rail.scrollTo({ left, behavior: c.reducedMotion ? 'auto' : 'smooth' })
  }, [index, c.reducedMotion])

  if (!count) return null
  const current = items[index]

  return (
    <>
      <section
        ref={c.rootRef}
        aria-roledescription="carousel"
        aria-label={labels.label}
        className="relative"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') (e.preventDefault(), c.prev())
          else if (e.key === 'ArrowRight') (e.preventDefault(), c.next())
        }}
        {...c.rootHandlers}
      >
        {/* Stage: the photo, with the title and controls on a frosted strip along its bottom */}
        <div
          className="relative mx-auto aspect-square max-w-[1100px] touch-pan-y overflow-hidden rounded-[20px] bg-ink shadow-[0_40px_80px_-40px_rgba(27,42,107,0.55)] sm:aspect-[3/2] lg:aspect-[16/9]"
          {...c.dragHandlers}
        >
          {items.map((item, i) => {
            if (!seen.has(i)) return null
            const active = i === index
            const inside = isPortrait(item) // tall photo: shown whole, on a blurred copy of itself
            return (
              <div
                key={i}
                aria-hidden={active ? undefined : true}
                className={`gallery-layer absolute inset-0 ${active ? 'is-active' : ''}`}
                style={active && c.dragging ? { transform: `translateX(${c.dragX * 0.4}px)`, transition: 'none' } : undefined}
              >
                {inside && (
                  <img
                    src={item.srcSmall ?? item.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl select-none"
                  />
                )}
                <div className="gallery-zoom h-full w-full">
                  <Picture item={item} eager={i === 0} sizes="(min-width: 1180px) 1100px, 100vw" fit={inside ? 'inside' : 'cover'} />
                </div>
              </div>
            )
          })}

          {/* The whole photo opens full screen */}
          <button
            type="button"
            data-gallery-open
            aria-label={`${labels.open}: ${current.alt}`}
            onClick={() => setLightboxOpen(true)}
            className="group absolute inset-0 z-10 cursor-zoom-in rounded-[20px]"
          >
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/85 text-brand-600 opacity-0 shadow-sm backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <Icon name="expand" size={18} />
            </span>
          </button>

          {/* Frosted strip: title (crossfades) + controls, then counter + progress */}
          <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/20 bg-ink/40 px-4 pt-3 pb-3.5 text-white backdrop-blur-md sm:px-6 sm:pt-4 sm:pb-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
                {items.map((item, i) => (
                  <div
                    key={i}
                    aria-hidden={i !== index}
                    className={`gallery-caption [grid-area:1/1] self-center ${i === index ? 'is-active' : 'pointer-events-none'} ${item.markClass ?? ''}`}
                  >
                    <h3 className="font-display text-[17px] leading-snug font-medium sm:text-[22px]">{item.title}</h3>
                    {((item.showDate !== false && item.date) || item.caption) && (
                      <p className="mt-0.5 truncate text-[12px] text-white/80 sm:text-[14px]">
                        {item.showDate !== false && item.date && <span className={item.dateMarkClass}>{item.date}</span>}
                        {item.showDate !== false && item.date && item.caption && ' · '}
                        {item.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {count > 1 && (
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                  {c.autoplay && (
                    <button
                      type="button"
                      onClick={c.togglePaused}
                      aria-label={c.userPaused ? labels.play : labels.pause}
                      className="grid h-10 w-10 place-items-center rounded-full text-white transition-colors hover:bg-white/15"
                    >
                      <Icon name={c.userPaused ? 'play' : 'pause'} size={18} strokeWidth={2.2} />
                    </button>
                  )}
                  <button type="button" onClick={c.prev} aria-label={labels.prev} className={roundBtn}>
                    <Icon name="chevronLeft" size={20} strokeWidth={2} />
                  </button>
                  <button type="button" onClick={c.next} aria-label={labels.next} className={roundBtn}>
                    <Icon name="chevronRight" size={20} strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>

            {count > 1 && (
              <div className="mt-3 flex items-center gap-3 sm:mt-4">
                <p className="shrink-0 font-display text-[14px] tracking-[0.04em] text-white/75 tabular-nums sm:text-[15px]" aria-hidden="true">
                  <span className="font-semibold text-white">{pad(index + 1)}</span> / {pad(count)}
                </p>
                <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
                  {c.autoplay ? (
                    <span
                      key={c.position}
                      className="carousel-progress absolute inset-0 origin-left rounded-full bg-white"
                      style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: c.playing ? 'running' : 'paused' }}
                      onAnimationEnd={(e) => e.target === e.currentTarget && c.advance()}
                    />
                  ) : (
                    <span className="absolute inset-0 origin-left rounded-full bg-white" style={{ transform: `scaleX(${(index + 1) / count})` }} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filmstrip: every photo, the current one ringed in navy */}
        {count > 1 && (
          <div ref={railRef} className="gallery-rail relative mx-auto mt-6 flex max-w-[1100px] gap-3 overflow-x-auto p-1 lg:mt-8">
            {items.map((item, i) => {
              const active = i === index
              return (
                <button
                  key={i}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${labels.slide} ${i + 1} ${labels.of} ${count}: ${item.title}`}
                  onClick={() => c.goTo(i)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50 transition duration-300 sm:h-20 sm:w-28 ${
                    active ? 'opacity-100 ring-2 ring-brand-600 ring-offset-2 ring-offset-page' : 'opacity-55 hover:opacity-100'
                  }`}
                >
                  <img
                    src={item.srcSmall ?? item.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{ objectPosition: item.focus ?? (isPortrait(item) ? '50% 25%' : '50% 50%') }}
                    className="h-full w-full object-cover select-none"
                  />
                </button>
              )
            })}
          </div>
        )}

        {/* Announce slide changes (quiet while autoplaying) */}
        <p className="sr-only" aria-live={c.playing ? 'off' : 'polite'} aria-atomic="true">
          {`${labels.slide} ${index + 1} ${labels.of} ${count}: ${current.title}`}
        </p>
      </section>

      <Lightbox
        open={lightboxOpen}
        item={{
          src: current.src,
          srcSet: srcSetOf(current),
          sizes: '(min-width: 640px) 853px, 100vw',
          fallback: current.fallback,
          width: current.width,
          height: current.height,
          alt: current.alt,
          title: current.title,
          caption: current.caption,
          meta: `${current.showDate !== false ? `${current.date} · ` : ''}${pad(index + 1)} / ${pad(count)}`,
        }}
        index={index}
        count={count}
        labels={labels}
        atStart={c.atStart}
        atEnd={c.atEnd}
        onClose={() => {
          setLightboxOpen(false)
          requestAnimationFrame(() => c.rootRef.current?.querySelector<HTMLElement>('[data-gallery-open]')?.focus())
        }}
        onPrev={c.prev}
        onNext={c.next}
      />
    </>
  )
}
