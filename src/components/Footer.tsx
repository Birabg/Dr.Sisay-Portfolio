import { useEffect, useRef } from 'react'
import { footer, profile } from '../content'
import { navItems } from '../lib/visible'
import Icon from './Icon'

/** Scales the text so it exactly fills its container on one line (capped). */
function useFitText(max = 240) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = ref.current
    const box = el?.parentElement
    if (!el || !box) return
    const fit = () => {
      el.style.fontSize = '100px'
      const ratio = box.clientWidth / el.scrollWidth
      el.style.fontSize = `${Math.min(max, Math.floor(100 * ratio * 0.98))}px`
    }
    // ResizeObserver fires once on observe, so no synchronous measure on mount.
    let raf = 0
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    }
    const ro = new ResizeObserver(schedule)
    ro.observe(box)
    document.fonts?.ready.then(schedule)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [max])
  return ref
}

export default function Footer() {
  const year = new Date().getFullYear()
  const wordmark = useFitText()

  return (
    <footer className="overflow-hidden bg-white">
      <div className="mx-auto max-w-[1432px] px-6 sm:px-10 xl:px-14">
        {/* Outlined wordmark (decorative: the name is in the copyright line) */}
        <div aria-hidden="true" className="pt-6 select-none">
          <p
            ref={wordmark}
            className="mx-auto w-max font-display text-[12vw] leading-none font-semibold whitespace-nowrap text-transparent [-webkit-text-stroke:1.5px_#DCE2F2]"
          >
            {profile.name}
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-5 border-t border-line py-8 text-sm text-muted md:flex-row md:justify-between">
          <p>
            © {year} {profile.fullName}, {profile.postNominals}
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {navItems.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition-colors hover:text-brand-600">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#top" className="inline-flex items-center gap-2 font-medium text-brand-600 hover:text-brand-700">
            {footer.backToTop}
            <Icon name="arrowUp" size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
