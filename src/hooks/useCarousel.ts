import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

export const mod = (n: number, m: number) => ((n % m) + m) % m

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

type DragState = { id: number; x: number; y: number; t: number; dx: number; axis: 'x' | 'y' | null }

/**
 * Index, autoplay and drag logic for an infinite "center mode" carousel.
 * - `position` is an unbounded virtual index (so wrapping animates the short way);
 *   `index` is the real item index.
 * - Autoplay is driven by the progress bar: when its CSS animation ends, call `next()`.
 *   `playing` says whether that animation should run.
 */
export function useCarousel(count: number, { held = false }: { held?: boolean } = {}) {
  const [position, setPosition] = useState(0)
  const index = count ? mod(position, count) : 0

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const autoplay = !reducedMotion && count > 1

  // Reasons to pause
  const [userPaused, setUserPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pageHidden, setPageHidden] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)

  const playing = autoplay && !userPaused && !hovered && !focused && !pageHidden && onScreen && !dragging && !held

  const next = useCallback(() => setPosition((p) => p + 1), [])
  const prev = useCallback(() => setPosition((p) => p - 1), [])
  /** Go to a real item index, travelling the shortest way round. */
  const goTo = useCallback(
    (target: number) =>
      setPosition((p) => {
        let delta = mod(target - mod(p, count), count)
        if (delta > count / 2) delta -= count
        return p + delta
      }),
    [count],
  )
  const goBy = useCallback((delta: number) => setPosition((p) => p + delta), [])

  // Page visibility
  useEffect(() => {
    const onVis = () => setPageHidden(document.hidden)
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // Off-screen detection
  const rootRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Hover / keyboard-focus pause handlers for the carousel root
  const rootHandlers = {
    onPointerEnter: (e: ReactPointerEvent) => e.pointerType === 'mouse' && setHovered(true),
    onPointerLeave: (e: ReactPointerEvent) => e.pointerType === 'mouse' && setHovered(false),
    onFocus: (e: React.FocusEvent) => setFocused((e.target as Element).matches(':focus-visible')),
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
    },
  }

  // Drag / swipe with pointer events
  const drag = useRef<DragState | null>(null)
  const suppressClick = useRef(false)

  const dragHandlers = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || count < 2) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, axis: null }
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const d = drag.current
      if (!d || e.pointerId !== d.id) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (!d.axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
        d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (d.axis === 'x') {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
        }
      }
      if (d.axis !== 'x') return
      d.dx = dx
      // Rubber band: movement gets heavier the further you pull.
      const w = e.currentTarget.clientWidth || 1
      setDragX(dx / (1 + Math.abs(dx) / w))
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => endDrag(e, false),
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => endDrag(e, true),
    onClickCapture: (e: React.MouseEvent) => {
      if (suppressClick.current) {
        e.preventDefault()
        e.stopPropagation()
        suppressClick.current = false
      }
    },
  }

  function endDrag(e: ReactPointerEvent<HTMLElement>, cancelled: boolean) {
    const d = drag.current
    drag.current = null
    if (!d || e.pointerId !== d.id || d.axis !== 'x') return
    const w = e.currentTarget.clientWidth || 1
    const velocity = d.dx / Math.max(1, performance.now() - d.t) // px per ms
    const threshold = Math.min(80, w * 0.15)
    if (!cancelled) {
      if (d.dx < -threshold || velocity < -0.5) next()
      else if (d.dx > threshold || velocity > 0.5) prev()
    }
    suppressClick.current = Math.abs(d.dx) > 6
    window.setTimeout(() => (suppressClick.current = false), 0)
    setDragX(0)
    setDragging(false)
  }

  return {
    position,
    index,
    next,
    prev,
    goTo,
    goBy,
    autoplay,
    playing,
    userPaused,
    togglePaused: () => setUserPaused((p) => !p),
    reducedMotion,
    rootRef,
    rootHandlers,
    dragHandlers,
    dragging,
    dragX,
  }
}
