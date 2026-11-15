/**
 * Shared card language, so every surface on the page follows the same rules:
 * - one radius (20px) for cards; pills stay fully round
 * - hairline border + a barely-there shadow; no big floating shadows
 * - static cards never lift on hover (only links and buttons react)
 * - no decorative icon tiles: hierarchy comes from type, rules and spacing
 */

/** Plain white card. */
export const surface = 'rounded-[20px] border border-line bg-white shadow-[0_1px_2px_rgba(18,23,43,0.04)]'

/** Navy feature card with a fine inner frame (certificate feel). */
export const featureSurface =
  'relative isolate overflow-hidden rounded-[20px] bg-brand-600 text-white shadow-[0_1px_2px_rgba(18,23,43,0.08),0_18px_40px_-24px_rgba(18,23,43,0.45)] after:pointer-events-none after:absolute after:inset-2 after:rounded-[14px] after:border after:border-white/12'

/**
 * Joined grid: cells share 1px hairlines instead of floating apart.
 * Put it on the <ul>/<dl>; give each cell `bg-white` (or a feature colour).
 */
export const joinedGrid = 'grid gap-px overflow-hidden rounded-[20px] border border-line bg-line'

/** Small uppercase label above a block. */
export const label = 'text-[12px] font-medium tracking-[0.14em] uppercase'

/** Dates, durations, counts: aligned figures. */
export const meta = 'text-[13px] tabular-nums'
