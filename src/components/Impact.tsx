import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { impact, sections, type ImpactCategory } from '../content'
import { sectionNo } from '../lib/visible'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

/* ── Category colours: the bright tone is for dots and decoration, the deep tone for text (AA) ── */
const CATEGORY: Record<ImpactCategory, { dot: string; text: string }> = {
  leadership: { dot: '#1B2A6B', text: 'text-brand-600' },
  research: { dot: '#3B82F6', text: 'text-[#1D4ED8]' },
  service: { dot: '#10B981', text: 'text-[#047857]' },
}
const ORDER: ImpactCategory[] = ['leadership', 'research', 'service']

const cardBase =
  'h-full rounded-[28px] transition-opacity duration-300'
const lightCard = `${cardBase} border border-[#E6E9F4] bg-white shadow-[0_1px_2px_rgba(27,42,107,0.04),0_24px_48px_-30px_rgba(27,42,107,0.3)]`

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Small uppercase category label with a coloured dot. */
function CategoryLabel({ dot, className, children }: { dot: string; className: string; children: ReactNode }) {
  return (
    <p className={`flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] uppercase ${className}`}>
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: dot }} />
      {children}
    </p>
  )
}

/** Counts up from 0 the first time it scrolls into view (900ms, ease-out). Final value straight away with reduced motion. */
function useCountUp(target: number) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [value, setValue] = useState(() => (prefersReducedMotion() || !('IntersectionObserver' in window) ? target : 0))
  useEffect(() => {
    const el = ref.current
    if (!el || value === target) return
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 900)
          setValue(Math.round(target * (1 - (1 - p) ** 3)))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once
  }, [target])
  return { ref, value }
}

/* ── Decorations (all aria-hidden) ─────────────────────────────────────────────────────────── */
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** One lead, a bracket to four departments, and a few people under each. Lines draw in, nodes pop. */
function OrgChart({ className }: { className: string }) {
  const mids = [35, 105, 175, 245]
  return (
    <svg aria-hidden="true" viewBox="0 0 280 160" fill="none" className={className}>
      <g stroke="white" strokeOpacity={0.35} strokeWidth={1.5} strokeLinecap="round">
        <path className="org-line" pathLength={1} style={d(0)} d="M140 32V58" />
        <path className="org-line" pathLength={1} style={d(250)} d="M35 58H245" />
        {mids.map((x, i) => (
          <path key={x} className="org-line" pathLength={1} style={d(450 + i * 60)} d={`M${x} 58V80`} />
        ))}
      </g>
      <circle className="org-node" style={d(0)} cx="140" cy="20" r="17" stroke="white" strokeOpacity={0.25} />
      <circle className="org-node" style={d(0)} cx="140" cy="20" r="10" fill="white" fillOpacity={0.9} />
      {mids.map((x, i) => (
        <g key={x}>
          <circle className="org-node" style={d(700 + i * 90)} cx={x} cy="88" r="7.5" fill="white" fillOpacity={0.32} />
          {[0, 1].map((row) =>
            [-12, 0, 12].map((dx) => (
              <circle
                key={`${row}${dx}`}
                className="org-node"
                style={d(950 + i * 90 + row * 60)}
                cx={x + dx}
                cy={114 + row * 16}
                r="3"
                fill="white"
                fillOpacity={0.18}
              />
            )),
          )}
        </g>
      ))}
    </svg>
  )
}

/** Dotted sphere in the corner of the research card (the dots drift = slow spin). */
function Globe() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 h-[250px] w-[250px]">
      <span className="impact-globe absolute inset-0 rounded-full" />
      <span className="absolute inset-[7%] rounded-full border border-[#3B82F6]/25" />
    </span>
  )
}

/** Two locations joined by a dashed, travelling route (desktop) or a vertical dashed line (phones). */
function Route({ sites, label }: { sites: string[]; label: string }) {
  const wrap = useRef<HTMLUListElement>(null)
  const dots = useRef<(HTMLSpanElement | null)[]>([])
  const [path, setPath] = useState('')
  const maskId = useRef(`route-${Math.random().toString(36).slice(2, 8)}`).current

  // Measure the two dots and draw a curve between them; redo on resize.
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const update = () => {
      const [a, b] = dots.current
      if (!a || !b) return
      const box = el.getBoundingClientRect()
      const c = (n: HTMLElement) => {
        const r = n.getBoundingClientRect()
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }
      }
      const p1 = c(a)
      const p2 = c(b)
      const dx = (p2.x - p1.x) * 0.55
      setPath(`M${p1.x} ${p1.y}C${p1.x + dx} ${p1.y} ${p2.x - dx} ${p2.y} ${p2.x} ${p2.y}`)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <ul aria-label={label} ref={wrap} className="relative flex flex-col gap-5 sm:block sm:h-[136px]">
      {/* phones: vertical dashed line between the stacked pins */}
      <span aria-hidden="true" className="absolute top-5 bottom-5 left-[21px] border-l-2 border-dashed border-[#10B981]/55 sm:hidden" />
      {/* tablet/desktop: curved route */}
      {path && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible sm:block">
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <path className="route-reveal" d={path} pathLength={1} stroke="white" strokeWidth={8} fill="none" />
          </mask>
          <path
            className="route-dash"
            d={path}
            mask={`url(#${maskId})`}
            stroke="#10B981"
            strokeOpacity={0.75}
            strokeWidth={2}
            strokeDasharray="6 10"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
      {sites.map((site, i) => (
        <li
          key={site}
          className={`relative z-[1] inline-flex w-fit items-center gap-2.5 rounded-full bg-white py-2 pr-4 pl-3 text-sm font-medium whitespace-nowrap text-ink shadow-[0_1px_2px_rgba(4,120,87,0.08),0_12px_24px_-12px_rgba(4,120,87,0.35)] ${
            i === 0 ? 'sm:absolute sm:bottom-0 sm:left-0' : 'sm:absolute sm:top-0 sm:right-0'
          }`}
        >
          <span
            ref={(el) => {
              dots.current[i] = el
            }}
            aria-hidden="true"
            className="relative grid h-[18px] w-[18px] place-items-center"
          >
            <span className="absolute inset-0 rounded-full bg-[#10B981]/35 motion-safe:animate-ping" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white" />
          </span>
          {site}
        </li>
      ))}
    </ul>
  )
}

/* ── Cards ─────────────────────────────────────────────────────────────────────────────────── */
function FeaturedCard() {
  const f = impact.featured
  const { ref, value } = useCountUp(f.stat.value)
  return (
    <article
      className={`${cardBase} relative isolate flex flex-col overflow-hidden bg-[linear-gradient(135deg,#1B2A6B_0%,#24368A_55%,#2E46A8_100%)] p-7 text-white shadow-[0_2px_4px_rgba(27,42,107,0.12),0_40px_80px_-30px_rgba(27,42,107,0.7)] sm:p-9 lg:min-h-[480px]`}
    >
      <OrgChart className="pointer-events-none absolute top-7 right-6 -z-10 w-[120px] sm:top-9 sm:right-9 sm:w-[220px] xl:w-[260px]" />

      <CategoryLabel dot="#AFBBEA" className="text-[#AFBBEA]">
        {f.label}
      </CategoryLabel>
      <h3 className="mt-5 max-w-[62%] font-display text-[clamp(28px,3vw,40px)] leading-[1.08] font-medium tracking-[-0.015em] sm:max-w-[55%]">
        {f.title}
      </h3>
      <p className="mt-2 text-[15px] text-[#C9D1F5]">
        {f.org} <span aria-hidden="true">·</span> {f.period}
      </p>

      <div className="mt-10 flex items-end gap-4 sm:gap-5 lg:mt-auto lg:pt-8">
        <p ref={ref} aria-hidden="true" className="font-display text-[clamp(84px,9vw,120px)] leading-[0.78] font-medium tracking-[-0.05em] tabular-nums">
          {value}
        </p>
        <p className="max-w-[13rem] pb-1 text-[15px] leading-snug text-[#DCE2FA]">
          <span className="sr-only">{f.stat.value} </span>
          {f.stat.label}
        </p>
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        {f.also.map((a) => (
          <div key={a.label} className="rounded-[18px] border border-white/12 bg-white/[0.08] px-4 py-3.5 backdrop-blur-sm">
            <dt className="text-[11px] font-semibold tracking-[0.14em] text-[#AFBBEA] uppercase">{a.label}</dt>
            <dd className="mt-1 text-sm leading-snug text-white">{a.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}

function ResearchCard() {
  const r = impact.research
  const c = CATEGORY.research
  return (
    <article className={`${lightCard} relative isolate flex flex-col overflow-hidden p-7 sm:p-9`}>
      <Globe />
      <CategoryLabel dot={c.dot} className={c.text}>
        {r.label}
      </CategoryLabel>
      <h3 className="mt-5 max-w-[80%] font-display text-[28px] leading-[1.15] font-medium tracking-[-0.01em] text-ink">{r.title}</h3>

      <ol className="mt-6 divide-y divide-line border-y border-line">
        {r.studies.map((s, i) => (
          <li key={s.title} className="py-1.5">
            <div className="-mx-3 flex items-start gap-4 rounded-2xl px-3 py-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAF2FE] font-display text-[15px] font-semibold text-[#1D4ED8] tabular-nums"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold leading-snug text-ink">{s.title}</h4>
              <p className="mt-0.5 text-sm leading-snug text-muted">{s.text}</p>
              <span className="mt-2 inline-block rounded-full bg-[#EAF2FE] px-2.5 py-1 text-[12px] font-medium text-[#1D4ED8] sm:hidden">{s.role}</span>
            </div>
            <span className="hidden shrink-0 rounded-full bg-[#EAF2FE] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#1D4ED8] sm:inline-block">{s.role}</span>
            </div>
          </li>
        ))}
      </ol>

      {r.extras.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2 lg:mt-auto lg:pt-6">
          {r.extras.map((x) => (
            <li key={x} className="rounded-[12px] border border-[#E6E9F4] bg-[#F6F7FB] px-3 py-1.5 text-[13px] leading-snug text-body">
              {x}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

type Service = (typeof impact.service)[number]

function SaltsCard({ item }: { item: Extract<Service, { kind: 'salts' }> }) {
  const c = CATEGORY.service
  return (
    <article
      className={`${cardBase} flex flex-col border border-[#D3EFE2] bg-[linear-gradient(160deg,#F0FBF6,#E3F6EE)] p-7 shadow-[0_1px_2px_rgba(4,120,87,0.05),0_24px_48px_-30px_rgba(4,120,87,0.35)] sm:p-9 lg:min-h-[400px]`}
    >
      <CategoryLabel dot={c.dot} className={c.text}>
        {item.label}
      </CategoryLabel>
      <h3 className="mt-5 font-display text-[28px] leading-[1.15] font-medium tracking-[-0.01em] text-ink">{item.title}</h3>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-body">{item.text}</p>
      <div className="mt-8 lg:mt-auto lg:pt-8">
        <Route sites={item.sites} label={item.routeLabel} />
      </div>
    </article>
  )
}

function IdpCard({ item }: { item: Extract<Service, { kind: 'idp' }> }) {
  const c = CATEGORY.service
  return (
    <article className={`${lightCard} relative isolate flex flex-col overflow-hidden p-7 sm:p-8 lg:min-h-[400px]`}>
      <CategoryLabel dot={c.dot} className={c.text}>
        {item.label}
      </CategoryLabel>
      <h3 className="mt-5 font-display text-[24px] leading-[1.2] font-medium tracking-[-0.01em] text-ink">
        {item.title}
        <span className="sr-only"> ({item.year})</span>
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-body">{item.text}</p>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -bottom-10 -z-10 font-display text-[150px] leading-none font-semibold text-transparent select-none [-webkit-text-stroke:1.5px_#DDEFE6]"
      >
        {item.year}
      </span>
      {/* Keeps room for the year on phones, where the card is otherwise short */}
      <span aria-hidden="true" className="block h-24 lg:hidden" />
    </article>
  )
}

function CommitteesCard({ active }: { active: ImpactCategory | null }) {
  const k = impact.committees
  return (
    <article className={`${lightCard} flex flex-col p-7 sm:p-8 lg:min-h-[400px]`}>
      <CategoryLabel dot={CATEGORY.leadership.dot} className="text-brand-600">
        {k.label}
      </CategoryLabel>
      <h3 className="mt-5 font-display text-[24px] leading-[1.2] font-medium tracking-[-0.01em] text-ink">{k.title}</h3>
      <ul className="mt-6 flex flex-wrap gap-2">
        {k.items.map((item) => (
          <li
            key={item.label}
            className={`rounded-[12px] border px-3 py-2 text-[13px] leading-snug font-medium transition-opacity duration-300 ${
              item.category === 'service' ? 'border-[#D3EFE2] bg-[#ECFAF3] text-[#047857]' : 'border-brand-100 bg-brand-50 text-brand-600'
            } ${active && active !== item.category ? 'opacity-40' : ''}`}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </article>
  )
}

function Dim({ off, children }: { off: string; children: ReactNode }) {
  return <div className={`h-full transition-opacity duration-300 ${off}`}>{children}</div>
}

/* ── Section ───────────────────────────────────────────────────────────────────────────────── */
export default function Impact() {
  const [hovered, setHovered] = useState<ImpactCategory | null>(null)
  const [pinned, setPinned] = useState<ImpactCategory | null>(null)
  const active = hovered ?? pinned
  const dim = (cats: ImpactCategory[]) => (active && !cats.includes(active) ? 'opacity-40' : '')

  const salts = impact.service.find((s): s is Extract<Service, { kind: 'salts' }> => s.kind === 'salts')
  const idp = impact.service.find((s): s is Extract<Service, { kind: 'idp' }> => s.kind === 'idp')
  const committeeCats = [...new Set(impact.committees.items.map((i) => i.category))]

  return (
    <section id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-[#F6F7FB]">
      {/* Faint dot grid, fading out from the top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(27,42,107,0.1)_1px,transparent_1.5px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom_left,black_10%,transparent_55%)]"
      />

      <div className="relative mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-7">
            <Eyebrow number={sectionNo.impact} label={sections.impact.label} />
            <h2
              id="impact-title"
              className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              {impact.heading}
              <br />
              <span className="font-semibold text-brand-600">{impact.headingAccent}</span>
            </h2>

            {/* Legend: hover or focus to preview, click to keep a category highlighted */}
            <div role="group" aria-label={impact.legendLabel} className="mt-8 flex flex-wrap gap-2">
              {ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={pinned === cat}
                  onClick={() => setPinned((p) => (p === cat ? null : cat))}
                  onMouseEnter={() => setHovered(cat)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(cat)}
                  onBlur={() => setHovered(null)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                    pinned === cat ? 'border-ink/15 bg-white text-ink shadow-[0_6px_16px_-10px_rgba(27,42,107,0.5)]' : 'border-transparent text-body hover:bg-white/70'
                  }`}
                >
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY[cat].dot }} />
                  {impact.categories[cat]}
                </button>
              ))}
            </div>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-muted lg:col-span-5 lg:pb-2">{impact.intro}</p>
        </Reveal>

        {/* Bento */}
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-12">
          <Reveal className="h-full md:col-span-2 lg:col-span-7">
            <Dim off={dim(['leadership'])}>
              <FeaturedCard />
            </Dim>
          </Reveal>
          <Reveal delay={90} className="h-full md:col-span-2 lg:col-span-5">
            <Dim off={dim(['research'])}>
              <ResearchCard />
            </Dim>
          </Reveal>
          {salts && (
            <Reveal delay={120} className="h-full md:col-span-2 lg:col-span-5">
              <Dim off={dim(['service'])}>
                <SaltsCard item={salts} />
              </Dim>
            </Reveal>
          )}
          {idp && (
            <Reveal delay={210} className="h-full lg:col-span-3">
              <Dim off={dim(['service'])}>
                <IdpCard item={idp} />
              </Dim>
            </Reveal>
          )}
          <Reveal delay={300} className="h-full lg:col-span-4">
            <Dim off={dim(committeeCats)}>
              <CommitteesCard active={active && committeeCats.includes(active) ? active : null} />
            </Dim>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
