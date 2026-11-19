import { useEffect, useRef, useState } from 'react'
import { journeyIntro, sections } from '../content'
import { featureSurface, meta, surface } from '../lib/ui'
import { journeyItems, mark, SHOW_PLACEHOLDERS, sectionNo } from '../lib/visible'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const firstYear = (period: string) => period.match(/\b(\d{4})\b/)?.[1]

/**
 * Drives the scroll "progress" line: scales the fill element to how far the
 * reading line (60% down the viewport) has travelled from the first node to the
 * last, and returns how many nodes it has passed. Fully filled for reduced motion.
 */
function useTimelineProgress() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    const fill = fillRef.current
    if (!wrap || !track || !fill) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let centers: number[] = []
    let start = 0
    let len = 0
    let raf = 0
    let lastActive = -1

    const measure = () => {
      const top = wrap.getBoundingClientRect().top
      centers = nodeRefs.current.filter(Boolean).map((n) => {
        const r = n!.getBoundingClientRect()
        return r.top + r.height / 2 - top
      })
      start = centers[0] ?? 0
      len = Math.max(0, (centers[centers.length - 1] ?? 0) - start)
      for (const el of [track, fill]) {
        el.style.top = `${start}px`
        el.style.height = `${len}px`
      }
    }

    const update = () => {
      raf = 0
      const y = reduce.matches ? len : window.innerHeight * 0.6 - wrap.getBoundingClientRect().top - start
      const p = len ? Math.min(1, Math.max(0, y / len)) : 1
      fill.style.transform = `scaleY(${p})`
      const n = centers.filter((c) => c - start <= y + 0.5).length
      if (n !== lastActive) {
        lastActive = n
        setActive(n)
      }
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const remeasure = () => {
      measure()
      schedule()
    }

    // First measure happens in the ResizeObserver callback (fires on observe), not during commit.
    const ro = new ResizeObserver(remeasure)
    ro.observe(wrap)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', remeasure)
    reduce.addEventListener('change', schedule)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', remeasure)
      reduce.removeEventListener('change', schedule)
      cancelAnimationFrame(raf)
    }
  }, [])

  return { wrapRef, trackRef, fillRef, nodeRefs, active }
}

export default function Journey() {
  const { wrapRef, trackRef, fillRef, nodeRefs, active } = useTimelineProgress()
  // Short timelines (fewer than 4 items) sit closer together.
  const compact = journeyItems.length < 4
  if (!journeyItems.length) return null

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative overflow-hidden bg-page">
      {/* Soft glow behind the end of the timeline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-260px] left-1/2 h-[760px] w-[1200px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(184,194,236,0.5),rgba(184,194,236,0.18)_55%,transparent)]"
      />

      <div className="section-rule relative mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow center number={sectionNo.journey} label={sections.journey.label} />
          <h2
            id="journey-title"
            className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
          >
            {journeyIntro.heading} <span className="font-semibold text-brand-600">{journeyIntro.headingAccent}</span>
          </h2>
          {journeyIntro.subtitle && <p className="mt-5 text-lg leading-relaxed text-muted">{journeyIntro.subtitle}</p>}
        </Reveal>

        <div ref={wrapRef} className={`relative ${compact ? 'mt-12 lg:mt-16' : 'mt-16 lg:mt-24'}`}>
          {/* Centre line + scroll progress fill (positioned from the first to the last node in JS) */}
          <div ref={trackRef} aria-hidden="true" className="absolute left-[10px] w-0.5 bg-[#E6E9F4] lg:left-[calc(50%-1px)]" />
          <div
            ref={fillRef}
            aria-hidden="true"
            style={{ transform: 'scaleY(0)' }}
            className="absolute left-[10px] w-0.5 origin-top bg-[linear-gradient(to_bottom,#B8C2EC,#1B2A6B)] shadow-[0_0_12px_rgba(27,42,107,0.35)] will-change-transform lg:left-[calc(50%-1px)]"
          />

          <ol className={compact ? 'space-y-6 lg:space-y-4' : 'space-y-8 lg:space-y-14'}>
            {journeyItems.map((item, i) => {
              const left = i % 2 === 0
              const year = item.hasPeriod ? firstYear(item.period) : undefined
              const isActive = i < active
              const current = !!item.current

              return (
                <li
                  key={`${item.title}-${i}`}
                  aria-current={current ? 'step' : undefined}
                  className="relative pl-12 lg:grid lg:grid-cols-[1fr_120px_1fr] lg:items-center lg:pl-0"
                >
                  {/* Card */}
                  <Reveal
                    from={left ? 'left' : 'right'}
                    delay={60}
                    className={`lg:row-start-1 lg:w-[540px] lg:max-w-full ${
                      left ? 'lg:col-start-1 lg:justify-self-end' : 'lg:col-start-3 lg:justify-self-start'
                    }`}
                  >
                    <article
                      className={`p-6 sm:p-8 ${mark(item.filled)} ${
                        current
                          ? featureSurface
                          : surface
                      }`}
                    >
                      
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          {(item.hasPeriod || SHOW_PLACEHOLDERS) && (
                            <span
                              className={`${meta} font-semibold tracking-[0.04em] ${mark(item.hasPeriod)} ${current ? 'text-brand-100' : 'text-brand-600'}`}
                            >
                              {item.period}
                            </span>
                          )}
                          {current && (
                            <span className={`${meta} inline-flex items-center gap-2 font-medium text-emerald-300`}>
                              <span aria-hidden="true" className="now-dot h-2 w-2 rounded-full bg-emerald-400" />
                              {journeyIntro.nowLabel}
                            </span>
                          )}
                        </div>
                        <h3
                          className={`mt-8 font-display text-[22px] leading-tight font-semibold tracking-[-0.01em] sm:text-[26px] ${
                            current ? 'text-white' : 'text-ink'
                          }`}
                        >
                          {item.title}
                        </h3>
                        {(item.hasPlace || SHOW_PLACEHOLDERS) && (
                          <p className={`mt-1.5 text-base ${mark(item.hasPlace)} ${current ? 'text-brand-100' : 'text-muted'}`}>{item.place}</p>
                        )}
                        {item.note && (
                          <p className={`mt-3 text-base leading-relaxed ${current ? 'text-brand-50' : 'text-body'}`}>{item.note}</p>
                        )}
                      </div>
                    </article>
                  </Reveal>

                  {/* Node */}
                  <span
                    ref={(el) => {
                      nodeRefs.current[i] = el
                    }}
                    aria-hidden="true"
                    className={`absolute rounded-full transition-[background-color,box-shadow] duration-500 lg:relative lg:top-auto lg:left-auto lg:col-start-2 lg:row-start-1 lg:justify-self-center ${
                      current
                        ? '-left-1 top-[18px] h-[30px] w-[30px] border-[3px] border-white bg-brand-600 shadow-[0_0_0_6px_rgba(27,42,107,0.15),0_0_28px_6px_rgba(27,42,107,0.45)] sm:top-[26px]'
                        : `top-[22px] left-0 h-[22px] w-[22px] border-2 border-brand-600 sm:top-[30px] ${
                            isActive ? 'bg-brand-600 shadow-[0_0_0_6px_rgba(27,42,107,0.12)]' : 'bg-white'
                          }`
                    }`}
                  />

                  {/* Ghost start year (desktop decoration) */}
                  {year && (
                    <span
                      aria-hidden="true"
                      className={`hidden font-display text-[clamp(96px,8vw,128px)] leading-none font-semibold text-transparent select-none [-webkit-text-stroke:1.5px_#E1E5F3] lg:row-start-1 xl:block ${
                        left ? 'lg:col-start-3 lg:justify-self-start' : 'lg:col-start-1 lg:justify-self-end'
                      }`}
                    >
                      {year}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
