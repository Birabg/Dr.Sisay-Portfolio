import { useEffect, useRef, useState } from 'react'

const reduced = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts up from 0 the first time the element is half in view (ease-out). Shows the final value straight away with reduced motion. */
export function useCountUp<T extends HTMLElement>(target: number, duration = 900) {
  const ref = useRef<T>(null)
  const [value, setValue] = useState(() => (reduced() || !('IntersectionObserver' in window) ? target : 0))
  useEffect(() => {
    const el = ref.current
    if (!el || value === target) return
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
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
