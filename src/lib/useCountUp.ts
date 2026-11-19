import { useEffect, useRef, useState } from 'react'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Counts up from 0 the first time the element is half in view (ease-out).
 * The prerendered HTML (and the first client render) hold the real number, so crawlers and
 * no-JS visitors read it; the count-up is armed after hydration. Off with reduced motion.
 */
export function useCountUp<T extends HTMLElement>(target: number, duration = 900) {
  const ref = useRef<T>(null)
  const [value, setValue] = useState(target)
  useEffect(() => {
    const el = ref.current
    if (!el || reduced() || !('IntersectionObserver' in window)) return
    let raf = 0
    let first = true
    const io = new IntersectionObserver(
      ([entry]) => {
        const wasFirst = first
        first = false
        if (!entry.isIntersecting) {
          if (wasFirst) setValue(0) // off screen at load: count up when it scrolls in
          return
        }
        io.disconnect()
        if (wasFirst) return // on screen at load: leave the number as it is
        const t0 = performance.now()
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / duration)
          setValue(Math.round(target * (1 - (1 - p) ** 3)))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per target
  }, [target])
  return { ref, value }
}
