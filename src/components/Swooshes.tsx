/** Decorative curved lines. Purely visual, hidden from assistive tech. */

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
}

/** Page background: sweeps behind the top-left and right side of the hero card. */
export function PageSwooshes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] overflow-hidden text-swoosh">
      <svg className="absolute -top-16 -left-40 w-[760px] opacity-80" viewBox="0 0 760 560">
        <path {...line} strokeWidth="1.5" d="M-20 520C90 300 260 150 520 90S740 40 780 20" />
        <path {...line} strokeWidth="1.25" d="M-20 430C120 240 300 120 560 70" />
        <path {...line} strokeWidth="1" d="M40 560C140 380 330 230 760 160" />
      </svg>
      <svg className="absolute top-[38%] -right-48 w-[620px] opacity-70" viewBox="0 0 620 700">
        <path {...line} strokeWidth="1.5" d="M640 0C420 160 300 330 330 520S520 700 640 690" />
        <path {...line} strokeWidth="1" d="M640 90C470 230 390 380 420 560" />
      </svg>
    </div>
  )
}

/** Light curves across the visible part of the navy band. */
export function BandSwooshes() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--band)] w-full text-white"
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
    >
      <path {...line} strokeWidth="1.25" opacity="0.12" d="M-10 78C260 18 520 22 1010 64" />
      <path {...line} strokeWidth="1" opacity="0.1" d="M-10 40C300 96 640 98 1010 30" />
    </svg>
  )
}
