import { useEffect } from 'react'

/** A soft double "heartbeat" ripple where the mouse clicks. Mouse only; off for reduced motion. */
export default function ClickRipple() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !fine.matches || reduced.matches) return
      const el = document.createElement('span')
      el.className = 'click-ripple'
      el.setAttribute('aria-hidden', 'true')
      el.style.left = `${e.clientX}px`
      el.style.top = `${e.clientY}px`
      document.body.appendChild(el)
      window.setTimeout(() => el.remove(), 900)
    }

    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  return null
}
