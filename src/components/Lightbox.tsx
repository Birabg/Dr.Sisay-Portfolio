import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Icon from './Icon'

/** One image shown in the viewer. */
export type LightboxItem = {
  src: string
  srcSet?: string
  sizes?: string
  fallback?: string // JPEG/PNG for browsers without WebP
  placeholder?: string // small image shown blurred until `src` has loaded
  width: number
  height: number
  alt: string
  title: string
  caption?: string
  meta?: string // small line above the title (date, counter…)
  links?: { href: string; label: string }[] // e.g. the programme's page, the issuer's website
  newTabLabel?: string // screen-reader hint for those links
}

export type LightboxLabels = {
  label: string
  close: string
  prev: string
  next: string
  zoomIn?: string
  zoomOut?: string
}

type Props = {
  open: boolean
  item: LightboxItem
  index: number
  count: number
  labels: LightboxLabels
  atStart?: boolean
  atEnd?: boolean
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  /** Double-tap / buttons / pinch zoom (1×–3×) with drag-to-pan. */
  zoom?: boolean
  /** Show the image as a sheet of paper (white border + paper shadow). */
  paper?: boolean
}

const MIN = 1
const MAX = 3
const STEP = 0.5
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Full-screen image viewer on a native <dialog> (focus trap, inert page, Esc to close),
 * shared by the Moments carousel and the certificate cards.
 */
export default function Lightbox({ open, item, index, count, labels, atStart, atEnd, onClose, onPrev, onNext, zoom = false, paper = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Gesture bookkeeping (refs: they change on every pointer move)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ startX: 0, startY: 0, startT: 0, pinchD: 0, pinchS: 1, moved: false })
  const lastTap = useRef({ t: 0, x: 0, y: 0 })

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

  // New image: reset zoom and wait for it to load again.
  useEffect(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
    setLoaded(false)
  }, [index, open])

  const handleClose = () => {
    document.documentElement.style.overflow = ''
    onClose()
  }

  /** Keep the zoomed image covering its frame (no empty gaps while panning). */
  const bound = (x: number, y: number, s: number) => {
    const r = frameRef.current?.getBoundingClientRect()
    if (!r) return { x: 0, y: 0 }
    const mx = (r.width * (s - 1)) / 2
    const my = (r.height * (s - 1)) / 2
    return { x: clamp(x, -mx, mx), y: clamp(y, -my, my) }
  }

  /** Zoom to `s`, keeping the point (px, py) (relative to the frame centre) where it is. */
  const zoomTo = (s: number, px = 0, py = 0) => {
    const next = clamp(s, MIN, MAX)
    const k = next / scale
    setOffset((o) => (next === 1 ? { x: 0, y: 0 } : bound(px - (px - o.x) * k, py - (py - o.y) * k, next)))
    setScale(next)
  }

  const local = (e: { clientX: number; clientY: number }) => {
    const r = frameRef.current!.getBoundingClientRect()
    return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (pointers.current.size === 1) {
      Object.assign(g, { startX: e.clientX, startY: e.clientY, startT: performance.now(), moved: false })
    } else if (pointers.current.size === 2 && zoom) {
      const [a, b] = [...pointers.current.values()]
      g.pinchD = Math.hypot(a.x - b.x, a.y - b.y)
      g.pinchS = scale
      g.moved = true
    }
    setDragging(true)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > 8) g.moved = true

    if (zoom && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const s = clamp((g.pinchS * Math.hypot(a.x - b.x, a.y - b.y)) / (g.pinchD || 1), MIN, MAX)
      setScale(s)
      setOffset((o) => (s === 1 ? { x: 0, y: 0 } : bound(o.x, o.y, s)))
    } else if (zoom && scale > 1) {
      setOffset((o) => bound(o.x + e.clientX - prev.x, o.y + e.clientY - prev.y, scale))
    }
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasSingle = pointers.current.size === 1
    pointers.current.delete(e.pointerId)
    if (pointers.current.size > 0) return
    setDragging(false)
    if (!wasSingle) return

    const g = gesture.current
    const dx = e.clientX - g.startX
    const dy = e.clientY - g.startY
    // Swipe between images (only when not zoomed in)
    if (scale === 1 && count > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 && !atEnd) onNext()
      else if (dx > 0 && !atStart) onPrev()
      return
    }
    // Double tap / double click toggles 1× ↔ 2× at that point
    if (zoom && !g.moved && performance.now() - g.startT < 300) {
      const now = performance.now()
      const t = lastTap.current
      if (now - t.t < 320 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 30) {
        const p = local(e)
        zoomTo(scale > 1 ? 1 : 2, p.x, p.y)
        lastTap.current = { t: 0, x: 0, y: 0 }
      } else {
        lastTap.current = { t: now, x: e.clientX, y: e.clientY }
      }
    }
  }

  const navBtn =
    'grid h-[52px] w-[52px] place-items-center rounded-full border-[1.5px] border-white/60 text-white transition-colors hover:bg-white hover:text-brand-600 aria-disabled:pointer-events-none aria-disabled:opacity-35'
  const zoomBtn =
    'grid h-10 w-10 place-items-center rounded-full text-white transition-colors hover:bg-white hover:text-brand-600 disabled:pointer-events-none disabled:opacity-35'

  const webp = item.srcSet ?? item.src

  return (
    <dialog
      ref={ref}
      aria-label={labels.label}
      onClose={handleClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' && !atStart) onPrev()
        else if (e.key === 'ArrowRight' && !atEnd) onNext()
        else if (zoom && (e.key === '+' || e.key === '=')) zoomTo(scale + STEP)
        else if (zoom && e.key === '-') zoomTo(scale - STEP)
        else if (e.key === 'Tab') {
          // Strict focus trap: wrap from the last visible button to the first (and back).
          const buttons = [...(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? [])].filter((el) => el.offsetParent !== null)
          const first = buttons[0]
          const last = buttons[buttons.length - 1]
          if (!first || !last) return
          if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus())
          else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus())
        }
      }}
      className="moments-dialog on-dark m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-white"
    >
      {open && (
        <div
          className="flex h-full flex-col items-center justify-center gap-6 px-4 py-16 sm:px-24"
          onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        >
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={labels.close}
            className="absolute top-4 right-4 z-10 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-brand-600 sm:top-6 sm:right-6"
          >
            <Icon name="x" size={22} strokeWidth={2} />
          </button>

          {zoom && (
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md sm:top-6 sm:left-6">
              <button type="button" onClick={() => zoomTo(scale - STEP)} disabled={scale <= MIN} aria-label={labels.zoomOut} className={zoomBtn}>
                <Icon name="minus" size={18} strokeWidth={2} />
              </button>
              <span aria-live="polite" className="min-w-[3ch] text-center text-[13px] tabular-nums">
                {Math.round(scale * 10) / 10}×
              </span>
              <button type="button" onClick={() => zoomTo(scale + STEP)} disabled={scale >= MAX} aria-label={labels.zoomIn} className={zoomBtn}>
                <Icon name="plus" size={18} strokeWidth={2} />
              </button>
            </div>
          )}

          <figure key={index} className="carousel-fade flex max-h-full min-h-0 flex-col items-center">
            {/* Frame: fixed to the fitted image size; the image zooms and pans inside it */}
            <div className={paper ? 'rounded-[6px] bg-white p-1.5 shadow-[0_40px_90px_-20px_rgba(0,0,0,0.7)]' : ''}>
              <div
                ref={frameRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                style={{ touchAction: zoom ? 'none' : 'pan-y' }}
                className={`relative overflow-hidden ${paper ? 'rounded-[3px]' : 'rounded-2xl'} ${
                  zoom ? (scale > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in') : ''
                }`}
              >
                {item.placeholder && !loaded && (
                  <img src={item.placeholder} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-105 object-cover blur-md" />
                )}
                <div
                  style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})` }}
                  className={`origin-center ${dragging ? '' : 'transition-transform duration-200 ease-out motion-reduce:transition-none'}`}
                >
                  <picture>
                    <source type="image/webp" srcSet={webp} sizes={item.sizes} />
                    <img
                      src={item.fallback ?? item.src}
                      width={item.width}
                      height={item.height}
                      alt={item.alt}
                      decoding="async"
                      draggable={false}
                      onLoad={() => setLoaded(true)}
                      className={`block h-auto max-h-[calc(100dvh-15rem)] w-auto max-w-[min(100%,1200px)] object-contain select-none ${
                        item.placeholder ? `transition-opacity duration-300 motion-reduce:transition-none ${loaded ? 'opacity-100' : 'opacity-0'}` : ''
                      }`}
                    />
                  </picture>
                </div>
              </div>
            </div>
            <figcaption className="mt-5 max-w-xl text-center">
              {item.meta && <p className="text-xs font-medium tracking-[0.12em] text-brand-100 uppercase">{item.meta}</p>}
              <p className="mt-2 font-display text-2xl font-medium">{item.title}</p>
              {item.caption && <p className="mt-1 text-base text-brand-50">{item.caption}</p>}
              {item.links && item.links.length > 0 && (
                <p className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1">
                  {item.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[15px] font-medium text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
                >
                  {link.label}
                  <Icon name="arrowUpRight" size={15} />
                  {item.newTabLabel && <span className="sr-only"> {item.newTabLabel}</span>}
                </a>
                  ))}
                </p>
              )}
            </figcaption>
          </figure>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label={labels.prev}
                aria-disabled={atStart || undefined}
                className={`${navBtn} absolute top-1/2 left-4 hidden -translate-y-1/2 sm:left-6 sm:grid`}
              >
                <Icon name="chevronLeft" size={22} strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label={labels.next}
                aria-disabled={atEnd || undefined}
                className={`${navBtn} absolute top-1/2 right-4 hidden -translate-y-1/2 sm:right-6 sm:grid`}
              >
                <Icon name="chevronRight" size={22} strokeWidth={2} />
              </button>
              <div className="flex gap-3 sm:hidden">
                <button type="button" onClick={onPrev} aria-label={labels.prev} aria-disabled={atStart || undefined} className={navBtn}>
                  <Icon name="chevronLeft" size={22} strokeWidth={2} />
                </button>
                <button type="button" onClick={onNext} aria-label={labels.next} aria-disabled={atEnd || undefined} className={navBtn}>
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
