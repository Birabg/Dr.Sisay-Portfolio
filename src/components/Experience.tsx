import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { experienceIntro as t, roles, sections, type Role } from '../content'
import { formatMonth, formatRange, parseYearMonth, toYearMonth } from '../lib/dates'
import { useCountUp } from '../lib/useCountUp'
import { firstStart, institutions, sectionNo, yearsInPracticeAt } from '../lib/visible'
import { useToday } from '../lib/today'
import Icon from './Icon'
import Monogram from './Monogram'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const defaultIndex = Math.max(0, roles.findIndex((r) => r.end === null))
const yearOf = (ym: string) => ym.slice(0, 4)
const period = (r: Role) => `${yearOf(r.start)} – ${r.end ? yearOf(r.end) : t.presentLabel}`

/* ── Timeline geometry: Jan of the first year → Jan of next year ─────────────────────────────── */
function timelineGeometry(todayDate: Date) {
  const today = toYearMonth(todayDate)
  const axisStart = Number(yearOf(firstStart ?? roles.at(-1)!.start))
  const axisEnd = today.year + 1
  const totalMonths = (axisEnd - axisStart) * 12
  const monthIndex = (ym: { year: number; month: number }) => (ym.year - axisStart) * 12 + ym.month - 1
  const pct = (m: number) => (m / totalMonths) * 100
  const nowPct = pct(monthIndex(today) + 0.5)
  // Year labels; the closing year is left off so it doesn't collide with the NOW tag.
  const years = Array.from({ length: axisEnd - axisStart }, (_, i) => axisStart + i)

  type Bar = { role: Role; index: number; lane: number; left: number; width: number; order: number }

  /** Oldest first; a role goes in the first lane where it doesn't overlap the previous bar. */
  const bars: Bar[] = (() => {
    const laneEnds: number[] = []
    return roles
      .map((role, index) => ({ role, index }))
      .sort((a, b) => a.role.start.localeCompare(b.role.start))
      .map(({ role, index }, order) => {
        const s = monthIndex(parseYearMonth(role.start))
        const e = role.end ? monthIndex(parseYearMonth(role.end)) : monthIndex(today) + 1
        let lane = laneEnds.findIndex((end) => end <= s)
        if (lane === -1) lane = laneEnds.length
        laneEnds[lane] = e
        return { role, index, lane, left: pct(s), width: pct(e - s), order }
      })
  })()
  const laneCount = Math.max(1, ...bars.map((b) => b.lane + 1))
  return { axisStart, years, pct, nowPct, bars, laneCount }
}

/* ── Header stats ─────────────────────────────────────────────────────────────────────────── */
function Stat({ value, suffix = '', label }: { value: number; suffix?: string; label: string }) {
  const { ref, value: shown } = useCountUp<HTMLParagraphElement>(value)
  return (
    <div className="sm:px-7 sm:first:pl-0 sm:last:pr-0">
      <p ref={ref} aria-hidden="true" className="font-display text-[40px] leading-none font-medium tracking-[-0.03em] text-brand-600 tabular-nums sm:text-[48px]">
        {shown}
        {suffix}
      </p>
      <p className="mt-2 text-[15px] leading-snug text-muted">
        <span className="sr-only">
          {value}
          {suffix}{' '}
        </span>
        {label}
      </p>
    </div>
  )
}

/* ── Career timeline ──────────────────────────────────────────────────────────────────────── */
function Timeline({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const today = useToday()
  const { axisStart, years, pct, nowPct, bars, laneCount } = useMemo(() => timelineGeometry(today), [today])
  return (
    <Reveal className="hidden rounded-[28px] border border-line bg-white p-6 sm:block lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h3 className="text-[12px] font-semibold tracking-[0.12em] text-brand-600 uppercase">
          {t.timelineLabel} <span aria-hidden="true">·</span> <span className="text-muted">{t.timelineRange.replace('{start}', String(axisStart))}</span>
        </h3>
        <ul aria-hidden="true" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <li className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-[5px] bg-[linear-gradient(90deg,#2E46A8,#1B2A6B)]" />
            {t.legend.selected}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-[5px] border border-[#D7DEF3] bg-[#E9EDF9]" />
            {t.legend.role}
          </li>
          <li className="flex items-center gap-2">
            <span className="tl-training h-3 w-5 rounded-[5px] border border-[#D7DEF3] bg-[#F4F6FC]" />
            {t.legend.training}
          </li>
        </ul>
      </div>

      <div className="-mx-2 mt-2 overflow-x-auto px-2 pb-1 lg:overflow-visible">
        <div className="relative min-w-[720px] pt-11">
          {/* Lanes with their bars */}
          <div className="space-y-2.5">
            {Array.from({ length: laneCount }, (_, lane) => (
              <div key={lane} className="relative h-10 rounded-xl bg-[#F7F8FC]">
                {bars
                  .filter((b) => b.lane === lane)
                  .map((b) => {
                    const active = b.index === selected
                    const current = b.role.end === null
                    const tipId = `tl-tip-${b.role.id}`
                    // Keep the tooltip inside the card: anchor it to the bar's inner side near the edges.
                    const mid = b.left + b.width / 2
                    const tipPos = mid > 65 ? 'right-0 [--tx:0%]' : mid < 35 ? 'left-0 [--tx:0%]' : 'left-1/2 [--tx:-50%]'
                    return (
                      <div key={b.role.id} className="tl-item absolute inset-y-0" style={{ left: `${b.left}%`, width: `${b.width}%` }}>
                        <button
                          type="button"
                          aria-pressed={active}
                          aria-describedby={tipId}
                          onClick={() => onSelect(b.index)}
                          style={{ '--d': `${150 + b.order * 140}ms` } as CSSProperties}
                          className={`tl-bar flex h-full w-full items-center gap-2 rounded-xl border px-3 text-left text-[13px] font-medium ${
                            active
                              ? 'border-transparent bg-[linear-gradient(90deg,#2E46A8,#1B2A6B)] text-white shadow-[0_8px_22px_-8px_rgba(27,42,107,0.65)]'
                              : `border-[#D7DEF3] text-brand-600 hover:border-brand-200 ${b.role.kind === 'training' ? 'tl-training bg-[#F4F6FC]' : 'bg-[#E9EDF9]'}`
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">
                            {b.role.shortTitle} <span className={active ? 'text-white/80' : 'text-brand-600/80'}>· {b.role.orgShort}</span>
                          </span>
                          {current && (
                            <span aria-hidden="true" className="relative grid h-2.5 w-2.5 shrink-0 place-items-center">
                              <span className="absolute inset-0 rounded-full bg-[#10B981]/50 motion-safe:animate-ping" />
                              <span className="h-2 w-2 rounded-full bg-[#10B981] ring-2 ring-white/80" />
                            </span>
                          )}
                        </button>
                        <span
                          id={tipId}
                          role="tooltip"
                          className={`tl-tip pointer-events-none absolute bottom-full ${tipPos} z-10 mb-2 rounded-lg bg-ink px-2.5 py-1.5 text-[13px] whitespace-nowrap text-white`}
                        >
                          {b.role.title} · {b.role.orgShort} · {formatMonth(b.role.start)} – {b.role.end ? formatMonth(b.role.end) : t.presentLabel}
                        </span>
                      </div>
                    )
                  })}
              </div>
            ))}
          </div>

          {/* Axis */}
          <div aria-hidden="true" className="relative mt-3 h-6 border-t border-line">
            {years.map((y) => (
              <span key={y} className="absolute top-0 text-[13px] text-muted tabular-nums" style={{ left: `${pct((y - axisStart) * 12)}%` }}>
                <span className="absolute top-0 left-0 h-1.5 w-px bg-[#D7DEF3]" />
                <span className={`absolute top-2 ${y === axisStart ? 'left-0' : '-translate-x-1/2'}`}>{y}</span>
              </span>
            ))}
          </div>

          {/* NOW line */}
          <div aria-hidden="true" className="pointer-events-none absolute top-9 bottom-0" style={{ left: `${nowPct}%` }}>
            <span className="absolute top-0 bottom-7 left-0 w-0.5 -translate-x-1/2 rounded-full bg-brand-600" />
            {/* Near the right edge the tag hangs left of the line so it stays inside the card */}
            <span
              className={`absolute bottom-0 left-0 rounded-md bg-brand-600 px-1.5 py-0.5 text-[12px] font-semibold tracking-[0.1em] text-white uppercase ${
                nowPct > 92 ? '-translate-x-[calc(100%-1px)]' : '-translate-x-1/2'
              }`}
            >
              {t.nowLabel}
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

/* ── Explorer: tabs + panel ───────────────────────────────────────────────────────────────── */
function Tabs({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const move = (i: number) => {
    onSelect(i)
    refs.current[i]?.focus()
    refs.current[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const last = roles.length - 1
    const next: Record<string, number> = {
      ArrowDown: selected === last ? 0 : selected + 1,
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowUp: selected === 0 ? last : selected - 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    }
    if (e.key in next) {
      e.preventDefault()
      move(next[e.key])
    }
  }

  return (
    <div
      role="tablist"
      aria-label={t.tabsLabel}
      onKeyDown={onKeyDown}
      className="-mx-6 flex snap-x gap-2 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:-mx-10 sm:px-10 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {roles.map((r, i) => {
        const active = i === selected
        return (
          <button
            key={r.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            id={`exp-tab-${r.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="exp-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(i)}
            className={`group relative flex w-[270px] shrink-0 snap-start items-center gap-4 rounded-[20px] border p-3.5 text-left transition-colors duration-300 lg:w-full lg:p-4 ${
              active ? 'border-line bg-white' : 'border-transparent hover:bg-white/60'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-4 bottom-4 left-0 w-1 rounded-r-full bg-brand-600 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}
            />
            <Monogram short={r.orgShort} size={48} tone={active ? 'solid' : 'outline'} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] leading-snug font-semibold text-ink lg:whitespace-normal">{r.title}</span>
              <span className="mt-0.5 block truncate text-sm text-muted">
                {r.orgShort} · {period(r)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`hidden shrink-0 transition-[translate,color] duration-300 lg:block ${active ? 'translate-x-0.5 text-brand-600' : 'text-[#B5BCD3] group-hover:text-brand-600'}`}
            >
              <Icon name="chevronRight" size={18} />
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Panel({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  // `shown` lags `selected` so the old content can fade out before the new one fades in.
  const [shown, setShown] = useState(selected)
  const [out, setOut] = useState(false)
  useEffect(() => {
    if (selected === shown) return
    if (reducedMotion()) {
      setShown(selected)
      return
    }
    setOut(true)
    const id = window.setTimeout(() => {
      setShown(selected)
      setOut(false)
    }, 200)
    return () => window.clearTimeout(id)
  }, [selected, shown])

  // Animate the height between roles instead of jumping.
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number>()
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const today = useToday()
  const r = roles[shown]
  const current = r.end === null
  const last = roles.length - 1

  return (
    <div
      id="exp-panel"
      role="tabpanel"
      aria-labelledby={`exp-tab-${roles[selected].id}`}
      tabIndex={0}
      className="relative isolate overflow-hidden rounded-[28px] border border-line bg-white"
    >
      <span
        key={r.id}
        aria-hidden="true"
        className="exp-year pointer-events-none absolute -top-10 right-4 -z-10 font-display text-[clamp(120px,16vw,200px)] leading-none font-semibold text-transparent select-none [-webkit-text-stroke:1.5px_#EEF1F8] sm:right-8"
      >
        {yearOf(r.start)}
      </span>

      <div className="exp-height" style={{ height }}>
        <div ref={inner} className={`exp-panel-body p-6 sm:p-10 ${out ? 'is-out' : ''}`}>
          <div className="flex items-center justify-between gap-4">
            {current ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFAF3] px-3 py-1 text-[12px] font-semibold tracking-[0.12em] text-[#047857] uppercase">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#10B981]" />
                {t.presentLabel}
              </span>
            ) : (
              <span />
            )}
            <span className="text-sm text-muted tabular-nums">
              {shown + 1} / {roles.length}
            </span>
          </div>

          <h3 className="mt-5 max-w-[30ch] font-display text-[clamp(26px,2.6vw,36px)] leading-[1.15] font-medium tracking-[-0.015em] text-ink">{r.title}</h3>
          {r.org && <p className="mt-2 text-[17px] text-body">{r.org}</p>}

          <ul className="mt-5 flex flex-wrap gap-2 text-sm text-body">
            <li className="inline-flex items-center gap-2 rounded-full border border-line bg-[#F6F7FB] px-3 py-1.5">
              <span aria-hidden="true" className="text-brand-600">
                <Icon name="calendar" size={15} />
              </span>
              {formatRange(r.start, r.end, today, t.presentLabel)}
            </li>
            {r.location && (
              <li className="inline-flex items-center gap-2 rounded-full border border-line bg-[#F6F7FB] px-3 py-1.5">
                <span aria-hidden="true" className="text-brand-600">
                  <Icon name="mapPin" size={15} />
                </span>
                {r.location}
              </li>
            )}
          </ul>

          <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {r.highlights.map((h) => (
              <li key={h.title} className="flex gap-4 rounded-[20px] border border-[#EEF0F7] bg-[#FAFBFE] p-5">
                <span aria-hidden="true" className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon name={h.icon} size={20} />
                </span>
                <span>
                  <span className="block font-semibold leading-snug text-ink">{h.title}</span>
                  <span className="mt-1 block text-[15px] leading-snug text-muted">{h.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
            {r.skills.length > 0 ? (
              <div>
                <h4 className="sr-only">{t.skillsLabel}</h4>
                <ul className="flex flex-wrap gap-2">
                  {r.skills.map((s) => (
                    <li key={s} className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-[13px] font-medium text-brand-600">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={t.prev}
                disabled={selected === 0}
                onClick={() => onSelect(selected - 1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-brand-600 transition-colors hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="chevronLeft" size={18} />
              </button>
              <button
                type="button"
                aria-label={t.next}
                disabled={selected === last}
                onClick={() => onSelect(selected + 1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-brand-600 transition-colors hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="chevronRight" size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Section ──────────────────────────────────────────────────────────────────────────────── */
export default function Experience() {
  const [selected, setSelected] = useState(defaultIndex)
  const yearsInPractice = yearsInPracticeAt(useToday())

  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-page">
      <div className="section-rule mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
        <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-6">
            <Eyebrow number={sectionNo.experience} label={sections.experience.label} />
            <h2 id="experience-title" className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink">
              {t.heading} <span className="font-semibold text-brand-600">{t.headingAccent}</span>
            </h2>
            {t.subtitle && <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{t.subtitle}</p>}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:flex sm:divide-x sm:divide-line lg:col-span-6 lg:justify-end">
            <Stat value={yearsInPractice} suffix="+" label={t.stats.years} />
            <Stat value={institutions} label={t.stats.institutions} />
            <Stat value={roles.length} label={t.stats.roles} />
            {t.extraStat.value > 0 && <Stat value={t.extraStat.value} label={t.extraStat.label} />}
          </div>
        </Reveal>

        <div className="mt-12">
          <Timeline selected={selected} onSelect={setSelected} />
        </div>

        <Reveal delay={100} className="mt-6 grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)] lg:items-start">
          <Tabs selected={selected} onSelect={setSelected} />
          <Panel selected={selected} onSelect={setSelected} />
        </Reveal>
      </div>
    </section>
  )
}
