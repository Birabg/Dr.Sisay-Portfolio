import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { mod, useCarousel } from '../hooks/useCarousel'
import Icon from './Icon'

export type CarouselItem = {
  src: string
  srcSmall: string
  width: number
  height: number
  alt: string
  title: string
  caption: string
  date: string
  focus?: string // CSS object-position for the cropped slide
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
const SIZES = '(min-width: 640px) 62vw, 88vw'
const pad = (n: number) => String(n).padStart(2, '0')

function Picture({ item, eager = false, fit = 'cover' }: { item: CarouselItem; eager?: boolean; fit?: 'cover' | 'contain' }) {
  const srcSet = item.srcSmall && item.srcSmall !== item.src ? `${item.srcSmall} 800w, ${item.src} 1600w` : undefined
  return (
    <img
      src={item.src}
      srcSet={srcSet}
      sizes={srcSet ? SIZES : undefined}
      width={item.width}
      height={item.height}
      alt={item.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={fit === 'cover' ? { objectPosition: item.focus } : undefined}
      className={fit === 'cover' ? 'h-full w-full object-cover select-none' : 'max-h-[72vh] w-auto max-w-full rounded-2xl object-contain'}
    />
  )
}

function CaptionBody({ item, large = false }: { item: CarouselItem; large?: boolean }) {
  return (
    <>
      {item.date && (
        <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600">{item.date}</p>
      )}
      <h3 className={`mt-3 font-display leading-tight font-medium text-ink ${large ? 'text-[26px]' : 'text-[22px] sm:text-2xl'}`}>
        {item.title}
      </h3>
      {item.caption && <p className="mt-1.5 text-[15px] leading-relaxed text-body">{item.caption}</p>}
    </>
  )
}

const roundBtn =
  'grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[1.5px] border-brand-600 text-brand-600 transition-colors hover:bg-brand-600 hover:text-white disabled:opacity-40'

export default function Carousel({ items, labels }: { items: CarouselItem[]; labels: CarouselLabels }) {
  const count = items.length
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const c = useCarousel(count, { held: lightboxOpen })
  const { position, index } = c
  const current = items[index]

  if (!count) return null

  // Render the active slide, its neighbours, and one hidden slide each side so
  // that slides entering from the edge animate in. Keys are virtual positions.
  const span = count > 1 ? 2 : 0
  const slots = Array.from({ length: span * 2 + 1 }, (_, i) => position - span + i)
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
          className={`carousel-stage relative mx-auto aspect-[4/3] w-[88%] touch-pan-y sm:aspect-[16/10] sm:w-[62%] ${c.dragging ? 'is-dragging' : ''}`}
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
              '--scale': active ? 1 : 0.86,
              opacity: active ? 1 : visible ? 0.45 : 0,
              filter: active ? 'none' : 'blur(2px)',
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
                    <Picture item={item} eager={pos === 0} />
                    {/* Bottom gradient keeps the caption readable */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/2 bg-[linear-gradient(to_top,rgba(12,18,48,0.45),transparent)] sm:block"
                    />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/80 text-brand-600 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Icon name="expand" size={18} />
                      </span>
                    )}
                  </button>

                  {/* Glass caption (tablet/desktop) */}
                  <div
                    className={`pointer-events-none absolute bottom-5 left-5 hidden w-[min(440px,calc(100%-40px))] rounded-[20px] bg-white/80 p-5 shadow-[0_12px_32px_-12px_rgba(12,18,48,0.4)] backdrop-blur-md transition-opacity duration-500 sm:block lg:bottom-7 lg:left-7 lg:p-6 ${
                      active ? 'opacity-100 delay-200' : 'opacity-0'
                    }`}
                  >
                    <CaptionBody item={item} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Caption under the image (mobile) */}
        <div key={index} className="carousel-fade mx-auto mt-5 w-[88%] rounded-[20px] border border-[#E6E9F4] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(27,42,107,0.3)] sm:hidden">
          <CaptionBody item={current} />
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="mx-auto mt-8 flex w-[88%] flex-wrap items-center gap-x-4 gap-y-5 sm:mt-10 sm:w-[62%] sm:flex-nowrap sm:gap-6">
            <p className="mr-auto shrink-0 font-display text-lg tracking-[0.04em] text-muted sm:mr-0" aria-hidden="true">
              <span className="font-semibold text-brand-600">{pad(index + 1)}</span> / {pad(count)}
            </p>

            <div className="relative order-first h-[3px] basis-full overflow-hidden rounded-full bg-[#E1E5F2] sm:order-none sm:flex-1 sm:basis-auto" aria-hidden="true">
              {c.autoplay ? (
                <span
                  key={position}
                  className="carousel-progress absolute inset-0 origin-left rounded-full bg-brand-600"
                  style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: c.playing ? 'running' : 'paused' }}
                  onAnimationEnd={(e) => e.target === e.currentTarget && c.next()}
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
              <button type="button" onClick={c.prev} aria-label={labels.prev} className={roundBtn}>
                <Icon name="chevronLeft" size={22} strokeWidth={2} />
              </button>
              <button type="button" onClick={c.next} aria-label={labels.next} className={roundBtn}>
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
        item={current}
        index={index}
        count={count}
        labels={labels}
        onClose={() => {
          setLightboxOpen(false)
          // Return focus to the slide that is active now (it may differ from the one opened).
          requestAnimationFrame(() =>
            c.rootRef.current?.querySelector<HTMLElement>('[aria-roledescription="slide"] button')?.focus(),
          )
        }}
        onPrev={c.prev}
        onNext={c.next}
      />
    </>
  )
}

function Lightbox({
  open,
  item,
  index,
  count,
  labels,
  onClose,
  onPrev,
  onNext,
}: {
  open: boolean
  item: CarouselItem
  index: number
  count: number
  labels: CarouselLabels
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal() // modal: traps focus, makes the page inert, Esc fires "cancel"
      document.documentElement.style.overflow = 'hidden'
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleClose = () => {
    document.documentElement.style.overflow = ''
    onClose()
  }

  const navBtn =
    'grid h-[52px] w-[52px] place-items-center rounded-full border-[1.5px] border-white/50 text-white transition-colors hover:bg-white hover:text-brand-600'

  return (
    <dialog
      ref={ref}
      aria-label={labels.label}
      onClose={handleClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') onPrev()
        else if (e.key === 'ArrowRight') onNext()
      }}
      className="moments-dialog on-dark m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-white"
    >
      {open && (
        <div className="flex h-full flex-col items-center justify-center gap-6 px-4 py-16 sm:px-24" onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={labels.close}
            className="absolute top-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-brand-600 sm:top-6 sm:right-6"
          >
            <Icon name="x" size={22} strokeWidth={2} />
          </button>

          <figure key={index} className="carousel-fade flex max-h-full min-h-0 flex-col items-center">
            <Picture item={item} eager fit="contain" />
            <figcaption className="mt-5 max-w-xl text-center">
              <p className="text-xs font-medium tracking-[0.12em] text-brand-100 uppercase">
                {item.date} <span aria-hidden="true">·</span> {pad(index + 1)} / {pad(count)}
              </p>
              <p className="mt-2 font-display text-2xl font-medium">{item.title}</p>
              {item.caption && <p className="mt-1 text-[15px] text-brand-50">{item.caption}</p>}
            </figcaption>
          </figure>

          {count > 1 && (
            <>
              <button type="button" onClick={onPrev} aria-label={labels.prev} className={`${navBtn} absolute top-1/2 left-4 hidden -translate-y-1/2 sm:grid sm:left-6`}>
                <Icon name="chevronLeft" size={22} strokeWidth={2} />
              </button>
              <button type="button" onClick={onNext} aria-label={labels.next} className={`${navBtn} absolute top-1/2 right-4 hidden -translate-y-1/2 sm:grid sm:right-6`}>
                <Icon name="chevronRight" size={22} strokeWidth={2} />
              </button>
              <div className="flex gap-3 sm:hidden">
                <button type="button" onClick={onPrev} aria-label={labels.prev} className={navBtn}>
                  <Icon name="chevronLeft" size={22} strokeWidth={2} />
                </button>
                <button type="button" onClick={onNext} aria-label={labels.next} className={navBtn}>
                  <Icon name="chevronRight" size={22} strokeWidth={2} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
