import { useState, type CSSProperties } from 'react'
import { mod, useCarousel } from '../hooks/useCarousel'
import Icon from './Icon'
import Lightbox from './Lightbox'

export type CarouselItem = {
  src: string // WebP, full size
  srcSmall?: string // WebP, ~480px wide
  fallback?: string // JPEG/PNG for browsers without WebP
  width: number
  height: number
  alt: string
  title: string
  caption: string
  date: string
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
const LOOP_MIN = 5 // fewer items than this: no infinite loop (avoids visible duplicates)
const pad = (n: number) => String(n).padStart(2, '0')
const isPortrait = (item: CarouselItem) => item.height > item.width

function Picture({
  item,
  eager = false,
  fit = 'cover',
  sizes,
}: {
  item: CarouselItem
  eager?: boolean
  fit?: 'cover' | 'contain'
  sizes: string
}) {
  const webpSet = item.srcSmall ? `${item.srcSmall} 480w, ${item.src} ${item.width}w` : item.src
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
        className={
          fit === 'cover'
            ? 'h-full w-full object-cover object-top select-none'
            : 'h-auto max-h-[72vh] w-auto max-w-full rounded-2xl object-contain'
        }
      />
    </picture>
  )
}

function CaptionBody({ item, center = false }: { item: CarouselItem; center?: boolean }) {
  return (
    <div className={`${center ? 'text-center' : ''} ${item.markClass ?? ''}`}>
      {item.showDate !== false && (
        <p className={`inline-flex rounded-full bg-brand-50 px-3 py-1 text-[13px] font-medium text-brand-600 ${item.dateMarkClass ?? ''}`}>
          {item.date}
        </p>
      )}
      <h3 className="mt-3 font-display text-2xl leading-tight font-medium text-ink">{item.title}</h3>
      {item.caption && <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-body">{item.caption}</p>}
    </div>
  )
}

const roundBtn =
  'grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[1.5px] border-brand-600 text-brand-600 transition-colors hover:bg-brand-600 hover:text-white aria-disabled:pointer-events-none aria-disabled:opacity-35'

export default function Carousel({ items, labels }: { items: CarouselItem[]; labels: CarouselLabels }) {
  const count = items.length
  const loop = count >= LOOP_MIN
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const c = useCarousel(count, { held: lightboxOpen, loop })
  const { position, index } = c

  if (!count) return null
  const current = items[index]

  // Frame: 4:5 for portrait photos (heads and caps never cropped), 16:10 otherwise.
  const portrait = items.every(isPortrait)
  const stageSize = portrait
    ? 'aspect-[4/5] w-[76%] sm:w-[min(48%,400px)] lg:w-[460px]'
    : 'aspect-[4/3] w-[88%] sm:aspect-[16/10] sm:w-[62%]'
  const sizes = portrait ? '(min-width: 1024px) 460px, (min-width: 640px) 400px, 76vw' : '(min-width: 640px) 62vw, 88vw'

  // Loop: active ±2 keyed by virtual position (slides entering from the edge animate in).
  // No loop: every real slide, positioned relative to the active one.
  const slots = loop
    ? Array.from({ length: 5 }, (_, i) => position - 2 + i)
    : Array.from({ length: count }, (_, i) => i)

  const stageStyle = { '--drag': `${c.dragX}px` } as CSSProperties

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
        {/* Slides */}
        <div
          className={`carousel-stage relative mx-auto touch-pan-y ${stageSize} ${c.dragging ? 'is-dragging' : ''}`}
          style={stageStyle}
          {...c.dragHandlers}
        >
          {slots.map((pos) => {
            const rel = pos - position
            const i = mod(pos, count)
            const item = items[i]
            const active = rel === 0
            const visible = Math.abs(rel) <= 1
            const slideStyle = {
              '--rel': rel,
              '--scale': active ? 1 : 0.9,
              opacity: active ? 1 : visible ? 0.6 : 0,
              zIndex: active ? 2 : visible ? 1 : 0,
            } as CSSProperties
            return (
              <div
                key={pos}
                role={active ? 'group' : undefined}
                aria-roledescription={active ? 'slide' : undefined}
                aria-label={active ? `${i + 1} ${labels.of} ${count}` : undefined}
                aria-hidden={active ? undefined : true}
                inert={!visible}
                style={slideStyle}
                className={`carousel-slide absolute inset-0 ${visible ? '' : 'pointer-events-none'}`}
              >
                <div
                  className={`relative h-full w-full overflow-hidden rounded-[22px] bg-brand-50 sm:rounded-[28px] ${
                    active
                      ? 'shadow-[0_2px_4px_rgba(27,42,107,0.08),0_24px_48px_-16px_rgba(27,42,107,0.35),0_60px_100px_-40px_rgba(27,42,107,0.45)]'
                      : 'shadow-[0_24px_48px_-28px_rgba(27,42,107,0.3)]'
                  }`}
                >
                  <button
                    type="button"
                    tabIndex={active ? 0 : -1}
                    aria-label={active ? `${labels.open}: ${item.alt}` : undefined}
                    onClick={() => (active ? setLightboxOpen(true) : c.goBy(rel))}
                    className="group block h-full w-full"
                  >
                    <Picture item={item} eager={i === 0} sizes={sizes} />
                    {/* Side slides: light navy tint so they read as "next up", not broken */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-brand-600/25 transition-opacity duration-500 ${active ? 'opacity-0' : 'opacity-100'}`}
                    />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/85 text-brand-600 opacity-0 shadow-sm backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Icon name="expand" size={18} />
                      </span>
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Caption under the active slide; all captions share one grid cell and crossfade (no layout shift) */}
        <div className="mx-auto mt-8 grid w-[88%] max-w-xl">
          {items.map((item, i) => (
            <div
              key={i}
              aria-hidden={i !== index}
              className={`carousel-caption [grid-area:1/1] ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              <CaptionBody item={item} center />
            </div>
          ))}
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="mx-auto mt-8 flex w-[88%] max-w-xl flex-wrap items-center gap-x-4 gap-y-5 sm:flex-nowrap sm:gap-6">
            <p className="mr-auto shrink-0 font-display text-lg tracking-[0.04em] text-muted sm:mr-0" aria-hidden="true">
              <span className="font-semibold text-brand-600">{pad(index + 1)}</span> / {pad(count)}
            </p>

            <div className="relative order-first h-[3px] basis-full overflow-hidden rounded-full bg-[#E1E5F2] sm:order-none sm:flex-1 sm:basis-auto" aria-hidden="true">
              {c.autoplay ? (
                <span
                  key={position}
                  className="carousel-progress absolute inset-0 origin-left rounded-full bg-brand-600"
                  style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: c.playing ? 'running' : 'paused' }}
                  onAnimationEnd={(e) => e.target === e.currentTarget && c.advance()}
                />
              ) : (
                <span
                  className="absolute inset-0 origin-left rounded-full bg-brand-600"
                  style={{ transform: `scaleX(${(index + 1) / count})` }}
                />
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {c.autoplay && (
                <button
                  type="button"
                  onClick={c.togglePaused}
                  aria-label={c.userPaused ? labels.play : labels.pause}
                  className="grid h-11 w-11 place-items-center rounded-full text-brand-600 transition-colors hover:bg-brand-50"
                >
                  <Icon name={c.userPaused ? 'play' : 'pause'} size={18} strokeWidth={2.2} />
                </button>
              )}
              <button type="button" onClick={c.prev} aria-label={labels.prev} aria-disabled={c.atStart || undefined} className={roundBtn}>
                <Icon name="chevronLeft" size={22} strokeWidth={2} />
              </button>
              <button type="button" onClick={c.next} aria-label={labels.next} aria-disabled={c.atEnd || undefined} className={roundBtn}>
                <Icon name="chevronRight" size={22} strokeWidth={2} />
              </button>
            </div>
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
          srcSet: current.srcSmall ? `${current.srcSmall} 480w, ${current.src} ${current.width}w` : undefined,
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
          // Return focus to the slide that is active now (it may differ from the one opened).
          requestAnimationFrame(() => c.rootRef.current?.querySelector<HTMLElement>('[aria-roledescription="slide"] button')?.focus())
        }}
        onPrev={c.prev}
        onNext={c.next}
      />
    </>
  )
}

