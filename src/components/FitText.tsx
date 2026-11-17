import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

type Props = {
  text: string
  /** Largest font size in px. */
  max?: number
  /** Font classes (family, weight, letter-spacing): applied to the measured copy too, so the measurement matches. */
  fontClassName?: string
  /** Visual-only classes (colour, gradient fill, padding). */
  className?: string
  style?: CSSProperties
}

const BASE = 100

/**
 * One line of text whose font-size is measured so its width exactly matches its container.
 * A hidden copy is rendered at 100px; fontSize = 100 × containerWidth / measuredWidth (capped at `max`).
 * Re-measured on container resize and once the webfonts have loaded; hidden until the first measurement.
 */
export default function FitText({ text, max = 240, fontClassName = '', className = '', style }: Props) {
  const boxRef = useRef<HTMLSpanElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState<number | null>(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const measure = measureRef.current
    if (!box || !measure) return
    let alive = true
    const fit = () => {
      if (!alive) return
      const measured = measure.getBoundingClientRect().width
      const available = box.clientWidth
      if (!measured || !available) return // hidden (display: none) right now: wait for the next resize
      setSize(Math.min(max, (BASE * available) / measured))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    document.fonts?.ready.then(fit)
    document.fonts?.addEventListener?.('loadingdone', fit)
    return () => {
      alive = false
      ro.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', fit)
    }
  }, [text, max])

  return (
    <span ref={boxRef} className="relative block w-full overflow-visible">
      {/* Measuring copy: same font and letter-spacing, fixed base size, never visible */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={`pointer-events-none invisible absolute top-0 left-0 inline-block whitespace-nowrap ${fontClassName}`}
        style={{ fontSize: BASE }}
      >
        {text}
      </span>
      <span
        className={`block whitespace-nowrap leading-[0.85] transition-opacity duration-500 ${fontClassName} ${className}`}
        style={{ ...style, fontSize: size ?? BASE, opacity: size == null ? 0 : 1 }}
      >
        {text}
      </span>
    </span>
  )
}
