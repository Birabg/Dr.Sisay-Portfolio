import { profile, ui } from '../content'

/*
 * Intro splash: "heartbeat → name". Static markup only: it is rendered into the HTML at build time
 * (scripts/prerender.ts → #splash-pre) and runs without React, so it plays from the very first paint
 * however long the app's JavaScript takes to arrive on a slow connection.
 *
 *   - The inline script in index.html decides before first paint whether to show it (first visit per
 *     session, no reduced motion, no bots, no Data Saver / 2G) and adds `splash-on` + `splash-pending`
 *     to <html>. It also runs the exit: skip (click, tap, Esc/Enter/Space, scroll, the Skip button),
 *     the early exit once fonts + hero photo are ready, and the clean-up.
 *   - The animations are plain CSS (src/index.css), so they start with the first paint.
 *
 * Timeline from first paint (about 3.8s; never longer than 4.1s):
 *   0–1400ms   ECG line draws left → right, glowing dot at its tip
 *   1100ms     line fades, "SG" monogram scales in; name (1500) and role (1700) rise in
 *   3000ms     exit (clip-path wipe upwards, 800ms) if fonts + hero photo are ready…
 *   3300ms     …and in any case by then: 3300 + 800 = 4.1s
 */

// Viewbox 600×120; the big spike is at the centre (x≈300), under the monogram.
const ECG = 'M0 64 H210 L222 64 L232 52 L242 64 H262 L276 80 L292 14 L308 104 L320 64 H344 L360 54 L376 64 H600'

const initials = profile.name
  .replace(/^Dr\.?\s+/i, '')
  .split(/\s+/)
  .map((w) => w[0])
  .join('')
  .slice(0, 2)
  .toUpperCase()

export default function SplashScreen() {
  return (
    <div id="splash-pre" role="status" aria-label={ui.splashLabel} className="splash-bg">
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
            {/* Glowing dot at the line's tip: a zero-length round-capped dash moved along the same path by
                CSS (same clock as the line; SMIL would wait for the page's load event on slow connections). */}
            <g className="splash-tip">
              <path d={ECG} pathLength={1} className="splash-dot" stroke="#B8C2EC" strokeOpacity={0.25} strokeWidth={18} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d={ECG} pathLength={1} className="splash-dot" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>

          <div
            aria-hidden="true"
            className="splash-mono grid h-[60px] w-[60px] place-items-center rounded-[18px] border-[1.5px] border-white/45 font-display text-[22px] font-semibold tracking-[0.04em] text-white sm:h-[72px] sm:w-[72px] sm:rounded-[20px] sm:text-[26px]"
          >
            {initials}
          </div>
        </div>

        <p aria-hidden="true" className="splash-rise splash-rise-1 mt-7 font-display text-[26px] leading-tight font-light text-white sm:text-[32px]">
          {profile.name}
        </p>
        <p aria-hidden="true" className="splash-rise splash-rise-2 mt-2 text-xs font-medium tracking-[0.2em] text-[#AFBBEA] uppercase">
          {profile.role}
        </p>
      </div>

      <button
        type="button"
        data-splash-skip
        className="absolute right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-10 rounded-full px-3 py-2 text-[13px] text-[#AFBBEA] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8 sm:bottom-8"
      >
        {ui.splashSkip}
      </button>
    </div>
  )
}
