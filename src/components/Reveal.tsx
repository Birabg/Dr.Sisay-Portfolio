import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  /** Slide in from a side on desktop (lg+); fades up on smaller screens. */
  from?: 'left' | 'right'
}

/**
 * Fades content in once it scrolls into view. Respects reduced motion via CSS.
 *
 * Starts VISIBLE: the prerendered HTML (what crawlers, link previews and no-JS visitors get)
 * shows everything. After hydration, the observer's first report hides only what is off screen
 * (so nothing visible ever flashes), and reveals it when it scrolls in. No layout is read here,
 * so sections with `content-visibility: auto` stay un-rendered until they are needed.
 */
export default function Reveal({ children, className = '', delay = 0, from }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    let first = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        } else if (first) {
          setVisible(false) // off screen at load: hide it, ready to reveal on scroll
        }
        first = false
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${from ? `from-${from}` : ''} ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
