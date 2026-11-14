import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { profile, ui } from '../content'

/*
 * Intro splash: "heartbeat → name". Shown once per browser session, never with
 * reduced motion. The inline script in index.html decides before first paint
 * (adds `splash-pending` to <html>, records the start time) and shows a matching
 * navy screen (#splash-pre) that this component takes over.
 *
 * Timeline from first paint (about 3.8s; never longer than 4.1s):
 *   0–1400ms   ECG line draws left → right, glowing dot at its tip
 *   1100ms     line fades, "SG" monogram scales in; name (1500) and role (1700) rise in
 *   3000ms     exit (clip-path wipe upwards, 800ms) if fonts + hero photo are ready…
 *   3300ms     …and in any case by then: 3300 + 800 = 4.1s
 * Any click, tap, key (Esc/Enter/Space), scroll or the Skip button ends it at once.
 *
 * The animations are CSS, but their clocks are pinned with the Web Animations API:
 * the exit wipe to first paint (so a long first render can never push it past
 * 1.8s), the intro to the moment this mounts. JS only ever brings the exit forward
 * (assets ready, or a skip).
 */

const PLANNED = 3000 // exit start when everything is ready
const CAP = 3300 // latest exit start (+800ms wipe = 4.1s); must match .splash-exit in index.css
const LATE = 2000 // React mounted this late: skip the intro (the pre-screen wipes itself)
const WIPE_MS = 800

// Viewbox 600×120; the big spike is at the centre (x≈300), under the monogram.
const ECG = 'M0 64 H210 L222 64 L232 52 L242 64 H262 L276 80 L292 14 L308 104 L320 64 H344 L360 54 L376 64 H600'

const initials = profile.name
  .replace(/^Dr\.?\s+/i, '')
  .split(/\s+/)
  .map((w) => w[0])
  .join('')
  .slice(0, 2)
  .toUpperCase()

declare global {
  interface Window {
    __splashT0?: number
    __splashForce?: boolean
  }
}

/** The page content behind the splash (inert + hidden from assistive tech while covered). */
const page = () => document.querySelector<HTMLElement>('[data-page]')

function reveal() {
  const html = document.documentElement
  if (!html.classList.contains('splash-pending')) return
  html.classList.remove('splash-pending') // unlocks scroll + starts the hero entrance
  const p = page()
  p?.removeAttribute('inert')
  p?.removeAttribute('aria-hidden')
  window.dispatchEvent(new Event('splash:done'))
}

/** Fonts + hero photo decoded. */
function assetsReady() {
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const img = document.querySelector<HTMLImageElement>('#top img')
  return Promise.all([fonts, img ? img.decode().catch(() => undefined) : undefined])
}

export default function Splash({ onDone }: { onDone: () => void }) {
  // Time since first paint when React took over (dev ?splash=1 restarts the clock).
  const [start] = useState(() => {
    if (window.__splashForce || window.__splashT0 === undefined) window.__splashT0 = performance.now()
    return performance.now() - window.__splashT0
  })
  const late = start > LATE
  // Compress the intro if React mounted late, so the total still fits.
  const k = Math.max(0.45, Math.min(1, (PLANNED - start) / PLANNED))

  const rootRef = useRef<HTMLDivElement>(null)
  const wipeRef = useRef<Animation | null>(null)
  const keyboardRef = useRef(false)
  const doneRef = useRef(false)
  const skipRef = useRef(() => {})

  useLayoutEffect(() => {
    document.getElementById('splash-pre')?.remove()
    try {
      sessionStorage.setItem('sg-splash-seen', '1')
    } catch {
      /* storage blocked: nothing to remember */
    }
    if (late) {
      reveal()
      onDone()
      return
    }
    const p = page()
    p?.setAttribute('inert', '')
    p?.setAttribute('aria-hidden', 'true')
    // Pin the clocks (CSS animations would otherwise start at the first frame after the page's first render).
    const t0 = window.__splashT0 ?? 0
    const now = performance.now()
    for (const a of rootRef.current?.getAnimations({ subtree: true }) ?? []) {
      if ((a as CSSAnimation).animationName === 'splash-wipe') {
        a.startTime = t0 // CSS delay is CAP, so the wipe starts at first paint + CAP at the latest
        wipeRef.current = a
      } else a.startTime = now
    }
  }, [late, onDone, start])

  useEffect(() => {
    if (late) return
    const root = rootRef.current
    if (!root) return
    const t0 = window.__splashT0 ?? 0
    const wipe = wipeRef.current

    // Bring the wipe forward to t0 + `at` (or now, if that has passed). Never later than the cap.
    const exitAt = (at: number) => {
      if (!wipe || wipe.startTime === null) return
      const begin = (wipe.startTime as number) + CAP
      const now = performance.now()
      if (now >= begin) return // already wiping
      wipe.startTime = Math.max(t0 + at, now) - CAP
    }
    skipRef.current = () => exitAt(0)

    let alive = true
    assetsReady().then(() => alive && exitAt(PLANNED))

    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      reveal()
      onDone()
      if (keyboardRef.current) document.querySelector<HTMLElement>('a[href="#main"]')?.focus({ preventScroll: true })
    }
    // Safety nets in case animation events never fire (e.g. animations disabled by the browser).
    const left = t0 + CAP - performance.now()
    const revealTimer = window.setTimeout(reveal, left + 150)
    const doneTimer = window.setTimeout(finish, left + WIPE_MS + 400)

    const onStart = (e: AnimationEvent) => {
      if (e.target === root && e.animationName === 'splash-wipe') reveal()
    }
    const onEnd = (e: AnimationEvent) => {
      if (e.target === root && e.animationName === 'splash-wipe') finish()
    }

    // Skip: any click/tap, Esc/Enter/Space, or a scroll attempt.
    const skip = () => exitAt(0)
    const onKey = (e: KeyboardEvent) => {
      keyboardRef.current = true
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        skip()
      }
    }
    const opts = { passive: true } as const
    root.addEventListener('animationstart', onStart)
    root.addEventListener('animationend', onEnd)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', skip, opts)
    window.addEventListener('wheel', skip, opts)
    window.addEventListener('touchmove', skip, opts)
    return () => {
      alive = false
      window.clearTimeout(revealTimer)
      window.clearTimeout(doneTimer)
      root.removeEventListener('animationstart', onStart)
      root.removeEventListener('animationend', onEnd)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
    }
  }, [late, onDone, start])

  if (late) return null

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label={ui.splashLabel}
      className="splash-bg splash-exit"
      style={{ '--k': k } as CSSProperties}
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div className="relative grid place-items-center">
          {/* ECG line, centred on the monogram */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 120"
            fill="none"
            className="splash-ecg pointer-events-none absolute top-1/2 left-1/2 w-[min(600px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          >
            <path
              d={ECG}
              pathLength={1}
              className="splash-line"
              stroke="#B8C2EC"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <g className="splash-tip">
              <circle r="9" fill="#B8C2EC" opacity="0.25" />
              <circle r="3.5" fill="#FFFFFF" />
              <animateMotion
                dur={`${1.4 * k}s`}
                fill="freeze"
                path={ECG}
                calcMode="spline"
                keyPoints="0;1"
                keyTimes="0;1"
                keySplines="0.25 0.6 0.3 1"
              />
            </g>
          </svg>

          <div className="splash-mono grid h-[60px] w-[60px] place-items-center rounded-[18px] border-[1.5px] border-white/45 font-display text-[22px] font-semibold tracking-[0.04em] text-white sm:h-[72px] sm:w-[72px] sm:rounded-[20px] sm:text-[26px]">
            {initials}
          </div>
        </div>

        <p className="splash-rise splash-rise-1 mt-7 font-display text-[26px] leading-tight font-light text-white sm:text-[32px]">
          {profile.name}
        </p>
        <p className="splash-rise splash-rise-2 mt-2 text-xs font-medium tracking-[0.2em] text-[#AFBBEA] uppercase">
          {profile.role}
        </p>
      </div>

      <button
        type="button"
        onClick={() => skipRef.current()}
        className="absolute right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-10 rounded-full px-3 py-2 text-[13px] text-[#AFBBEA] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8 sm:bottom-8"
      >
        {ui.splashSkip}
      </button>
    </div>
  )
}
