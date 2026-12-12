import { useEffect, useRef } from 'react'
import { profile } from '../content'

/** Rendered hero photo width per breakpoint (height-driven): matches photoHeight in Hero.tsx and the preload in index.html. */
export const HERO_SIZES = '(min-width: 1024px) 470px, (min-width: 768px) 365px, 292px'

/** The cutout photo again, without alt text: the hero photo is the one announced. Same files, so no extra download. */
export function CutoutCopy({ className }: { className: string }) {
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={`${profile.photoAvifMedium} 540w, ${profile.photoAvif} 718w`} sizes={HERO_SIZES} />
      <source type="image/webp" srcSet={`${profile.photoWebpMedium} 540w, ${profile.photoWebp} 718w`} sizes={HERO_SIZES} />
      <img src={profile.photo} alt="" width={profile.photoWidth} height={profile.photoHeight} loading="lazy" decoding="async" className={className} />
    </picture>
  )
}

type Box = { x: number; y: number; w: number; h: number }

/** Position in the page from layout only, so entrance animations and parallax don't skew it. */
function pageBox(el: HTMLElement): Box {
  let x = 0
  let y = 0
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft + (n === el ? 0 : n.clientLeft)
    y += n.offsetTop + (n === el ? 0 : n.clientTop)
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

/** Page pixels over which he fades in and out around a block of text. */
const FEATHER = 48

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * Scrolling from the hero to About carries the cutout photo from one to the other.
 *
 * <html data-flight> says who shows him: the hero ("hero"), this layer ("air") or the About arch
 * ("landed"); index.css hides the other two. He is placed in page coordinates, so once landed
 * nothing moves and scrolling stays native. Without JS, or with reduced motion, the attribute is
 * never set: both photos simply show in place.
 */
export default function CharacterFlight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const flyer = ref.current
    const hero = document.querySelector<HTMLElement>('.depth-photo')
    const seat = document.querySelector<HTMLElement>('.arch-character')
    const arch = seat?.closest<HTMLElement>('[data-arch]')
    const about = document.getElementById('about')
    const stack = hero?.closest<HTMLElement>('[data-hero-stack]')
    if (!flyer || !hero || !seat || !arch || !about || !stack) return

    const root = document.documentElement
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let from: Box
    let to: Box
    let texts: Box[] = []
    let crop = { top: 0, side: 0, bottom: 0 } // what the arch cuts off him, as a share of his size
    let start = 0
    let end = 1
    let progress = -1 // not placed yet
    let width = 0
    let last = 0
    let raf = 0

    const measure = () => {
      from = pageBox(hero)
      to = pageBox(seat)
      const a = pageBox(arch)
      texts = [...document.querySelectorAll<HTMLElement>('[data-flight-text]')]
        .filter((t) => t.offsetHeight)
        .map(pageBox)
        .sort((p, q) => p.y - q.y)
      crop = {
        top: Math.max(0, a.y - to.y) / to.h,
        side: Math.max(0, a.x - to.x) / to.w,
        bottom: Math.max(0, to.y + to.h - a.y - a.h) / to.h,
      }
      const vh = window.innerHeight
      start = vh * 0.04
      // Landed by the time the menu's "About" link comes to rest, so nobody stops mid-flight there
      const aboutRest = about.offsetTop - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)
      end = Math.max(start + 2, Math.min(a.y - vh * 0.28, aboutRest - 4))
      flyer.style.width = `${from.w}px`
      flyer.style.height = `${from.h}px`
    }

    const target = () => clamp((window.scrollY - start) / (end - start - 1)) // -1: scroll positions are rounded

    const draw = () => {
      if (progress <= 0) {
        root.dataset.flight = 'hero'
        return
      }
      if (progress >= 1) {
        root.dataset.flight = 'landed'
        return
      }
      const t = ease(progress)
      const arc = Math.sin(Math.PI * t)
      // Slightly smaller half-way, so he reads as lifting off and settling
      const scale = mix(1, to.w / from.w, t) * (1 - 0.12 * arc)
      const w = from.w * scale
      const h = from.h * scale
      const px = Number(stack.style.getPropertyValue('--px')) * 12 * (1 - t)
      const py = Number(stack.style.getPropertyValue('--py')) * 12 * (1 - t)
      const tx = ease(clamp(progress * 1.3)) // sideways first, so he drops into the arch from above
      const x = mix(from.x + from.w / 2, to.x + to.w / 2, tx) - w / 2 + px
      const y = mix(from.y + from.h / 2, to.y + to.h / 2, t) - h / 2 + py

      // He passes behind the text: only the part of him at the words' height turns faint, so they
      // stay readable and the rest of him stays solid
      const stops = ['#000 0px']
      let reach = -Infinity // where the previous fade ends: blocks closer than that share one
      for (const b of texts) {
        const beside = Math.min(x + w, b.x + b.w) - Math.max(x, b.x)
        if (beside <= 0 || y + h < b.y - FEATHER || y > b.y + b.h + FEATHER) continue
        const at = (pageY: number) => `${((pageY - y) / scale).toFixed(1)}px`
        if (b.y - FEATHER < reach) stops.pop()
        else stops.push(`#000 ${at(b.y - FEATHER)}`)
        reach = b.y + b.h + FEATHER
        const faint = `rgb(0 0 0 / ${mix(1, 0.16, clamp(beside / (w * 0.3))).toFixed(3)})`
        stops.push(`${faint} ${at(b.y)}`, `${faint} ${at(b.y + b.h)}`, `#000 ${at(reach)}`)
      }
      const pct = (v: number) => `${(v * 100).toFixed(2)}%`
      flyer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      flyer.style.clipPath = `inset(${pct(crop.top * t)} ${pct(crop.side * t)} ${pct(crop.bottom * t)})`
      // The second gradient softens his cut-off lower edge while he is in the air
      const mask = `linear-gradient(to bottom, ${stops.join(', ')}), linear-gradient(to top, transparent, #000 ${pct(Math.min(1, arc * 2) * 0.22)})`
      flyer.style.maskImage = mask
      root.dataset.flight = 'air'
    }

    // Follows the scroll with a little lag, so wheel steps and link jumps glide
    const tick = (now: number) => {
      const goal = target()
      const dt = Math.min(64, now - last || 16)
      last = now
      progress += (goal - progress) * (1 - Math.exp(-dt / 90))
      if (Math.abs(goal - progress) < 0.0008) progress = goal
      draw()
      raf = progress === goal ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (raf || motion.matches) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const reset = () => {
      cancelAnimationFrame(raf)
      raf = 0
      if (motion.matches) {
        delete root.dataset.flight
        return
      }
      measure()
      // First run (maybe part-way down the page) and window resizes: straight to the right spot.
      // Other layout changes, e.g. sections rendering further down: keep gliding.
      if (progress < 0 || width !== window.innerWidth) progress = target()
      width = window.innerWidth
      draw()
      wake()
    }

    const resize = new ResizeObserver(reset) // also reports once straight away
    resize.observe(document.body)
    resize.observe(arch)
    window.addEventListener('scroll', wake, { passive: true })
    motion.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      window.removeEventListener('scroll', wake)
      motion.removeEventListener('change', reset)
      delete root.dataset.flight
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="character-flight pointer-events-none absolute top-0 left-0 z-[1] origin-top-left">
      <CutoutCopy className="h-full w-full max-w-none select-none" />
    </div>
  )
}
