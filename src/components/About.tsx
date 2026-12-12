import { Fragment, type CSSProperties } from 'react'
import { about, journey, sections, type StatementSegment } from '../content'
import { isFilled } from '../lib/filled'
import { firstStart, languages, mark, sectionNo } from '../lib/visible'
import { CutoutCopy } from './CharacterFlight'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

function Segment({ s }: { s: StatementSegment }) {
  switch (s.style) {
    case 'bold':
      return <strong className="font-semibold text-brand-600">{s.text}</strong>
    case 'highlight':
      return (
        <mark className="bg-transparent bg-[linear-gradient(transparent_70%,#D9DFF6_70%)] font-semibold text-brand-600 [box-decoration-break:clone]">
          {s.text}
        </mark>
      )
    case 'muted':
      // #7E86A6: lightest grey that still passes 3:1 for large text on the #F7F9FD page
      return <span className="text-[#5A6180]">{s.text}</span>
    default:
      return <>{s.text}</>
  }
}

const label = 'text-[12px] font-semibold tracking-[0.12em] uppercase'

// "Practising since 2017": the earliest start date in Experience.
const sinceYear = firstStart ? firstStart.slice(0, 4) : ''

// Degree cards come from the journey items that carry a `degree`.
const degrees = journey.flatMap((j) =>
  j.degree
    ? [{ short: j.degree.short, text: j.degree.text, year: j.period.match(/\d{4}/g)?.at(-1) ?? '', school: j.place.split(',')[0] }]
    : [],
)

const SEGMENTS = 6

/* ── The hero's cutout photo lands in this arch (CharacterFlight.tsx), with the location chip over its bottom-left edge ── */
function ArchPhoto() {
  return (
    <Reveal className="relative mx-auto h-full w-full max-w-[420px] pb-8 xl:max-w-none xl:pb-0">
      <div data-arch className="relative h-[360px] overflow-hidden rounded-[200px_200px_28px_28px] bg-[linear-gradient(170deg,#E4E9FB_0%,#C3CDF2_55%,#9FAEE6_100%)] sm:h-[480px] xl:h-full xl:min-h-[520px]">
        <div className="absolute inset-0 flex items-start justify-center pt-[9%] xl:items-end xl:pt-0">
          <CutoutCopy className="arch-character h-auto w-[78%] max-w-none shrink-0 select-none xl:h-[93%] xl:w-auto" />
        </div>
        {/* Two fine rings following the arch */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[188px_188px_18px_18px] border border-brand-600/12" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-6 rounded-[176px_176px_10px_10px] border border-brand-600/12" />
      </div>

      {(about.place || sinceYear) && (
        <div className="about-chip absolute bottom-0 left-4 flex items-center gap-3 rounded-[18px] border border-white/70 bg-white/85 py-2.5 pr-5 pl-2.5 backdrop-blur-md sm:-left-4 xl:-bottom-6">
          <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
            <Icon name={about.place ? 'mapPin' : 'calendar'} size={18} />
          </span>
          <span>
            {about.place && <span className="block text-[15px] leading-tight font-semibold text-ink">{about.place}</span>}
            {sinceYear && (
              <span className={about.place ? 'mt-0.5 block text-sm leading-tight text-muted' : 'block text-[15px] leading-tight font-semibold text-ink'}>
                {about.practisingSince.replace('{year}', sinceYear)}
              </span>
            )}
          </span>
        </div>
      )}
    </Reveal>
  )
}

/* ── Story + degree cards ── */
function Story() {
  const [lead, ...rest] = about.paragraphs
  return (
    <Reveal delay={80} className="relative z-[2] flex h-full flex-col">
      <h3 className={`${label} text-brand-600`}>{about.storyLabel}</h3>
      <p className="mt-5 text-[20px] leading-[1.6] text-[#2A3150]">{lead}</p>
      {rest.map((p, i) => (
        <p key={i} className="mt-5 text-[17px] leading-[1.7] text-[#5A6180]">
          {p}
        </p>
      ))}
      {about.alsoWrittenAs.length > 0 && (
        <p className="mt-5 text-sm text-muted">
          Also written as{' '}
          {about.alsoWrittenAs.map((n, i) => (
            <Fragment key={n.text}>
              {i > 0 && ' · '}
              <span lang={n.lang}>{n.text}</span>
            </Fragment>
          ))}
        </p>
      )}

      {degrees.length > 0 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:mt-auto xl:pt-10">
          {degrees.map((d) => (
            <li key={d.short}>
              <a
                href="#journey"
                aria-label={`${d.short} ${d.year}, ${d.school}, ${d.text}. ${about.educationLink}`}
                className="block h-full rounded-[20px] border border-line bg-white p-5 transition-colors hover:border-brand-200"
              >
                <span className="inline-block rounded-full bg-brand-50 px-2.5 py-1 text-[13px] font-semibold tracking-[0.06em] text-brand-600 tabular-nums">
                  {d.short} · {d.year}
                </span>
                <span className="mt-3 block font-display text-[19px] leading-snug font-medium text-ink">{d.school}</span>
                <span className="mt-0.5 block text-[15px] text-muted">{d.text}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Reveal>
  )
}

/* ── Languages + certified-in card ── */
function FactCard() {
  return (
    <Reveal delay={160} className="relative z-[2] h-full">
      <div className="h-full rounded-[28px] border border-line bg-white p-8">
        {languages.length > 0 && (
          <section aria-labelledby="about-languages">
            <div className="flex items-baseline justify-between gap-4">
              <h3 id="about-languages" className={`${label} text-muted`}>
                {about.languagesLabel}
              </h3>
              <p className="font-display text-[15px] font-medium text-brand-600">
                {about.languagesValue} {languages.length}
              </p>
            </div>
            <ul className="mt-5 space-y-5">
              {languages.map((l, li) => (
                <li key={l.name} className={mark(isFilled(l.name))}>
                  <div aria-hidden="true" className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[18px] font-medium text-ink">{l.name}</span>
                    <span className="text-sm whitespace-nowrap text-muted">
                      {l.code ? (
                        <>
                          <strong className="mr-1 font-semibold text-brand-600">{l.code}</strong>
                          {l.level}
                        </>
                      ) : (
                        <strong className="font-semibold text-brand-600">{l.level}</strong>
                      )}
                    </span>
                  </div>
                  <div
                    role="img"
                    aria-label={`${l.name}: ${l.code ? `${l.code}, ` : ''}${l.level.toLowerCase()}`}
                    className="mt-2.5 grid grid-cols-6 gap-[5px]"
                  >
                    {Array.from({ length: SEGMENTS }, (_, i) => (
                      <span key={i} className="h-1.5 overflow-hidden rounded-full bg-[#E6E9F4]">
                        {i < l.score && (
                          <span
                            className="lang-seg-fill block h-full rounded-full bg-[linear-gradient(90deg,#3A55C4,#1B2A6B)]"
                            style={{ '--d': `${300 + li * 160 + i * 70}ms` } as CSSProperties}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">{about.languagesNote}</p>
          </section>
        )}

        {about.certifiedIn.items.length > 0 && (
          <section aria-labelledby="about-certified" className="mt-7 border-t border-line pt-7">
            <h3 id="about-certified" className={`${label} text-muted`}>
              {about.certifiedIn.label}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {about.certifiedIn.items.map((c) => (
                <li key={c} className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-1.5 text-sm font-semibold tracking-[0.04em] text-brand-600">
                  {c}
                </li>
              ))}
            </ul>
            <a href={about.certifiedIn.href} className="group mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-brand-600 hover:text-brand-700">
              <span className="underline decoration-brand-200 underline-offset-4 group-hover:decoration-brand-600">{about.certifiedIn.linkLabel}</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                →
              </span>
            </a>
          </section>
        )}
      </div>
    </Reveal>
  )
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-page">
      {/* Dot-grid texture, fading out towards the top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 tex-dots [mask-image:linear-gradient(to_top_right,black_15%,transparent_65%)]"
      />

      <div className="relative mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
        <Reveal className="relative z-[2]">
          <div data-flight-text className="w-fit">
            <Eyebrow id="about-title" asHeading number={sectionNo.about} label={sections.about.label} suffix={about.heading} />
          </div>
        </Reveal>

        <Reveal delay={80} className="relative z-[2]">
          <p data-flight-text className="mt-10 max-w-[1180px] font-display text-[clamp(32px,3.4vw,56px)] leading-[1.22] font-light tracking-[-0.02em] text-ink">
            {about.statement.map((s, i) => (
              <Segment key={i} s={s} />
            ))}
          </p>
        </Reveal>

        <div className="mt-16 grid items-stretch gap-x-10 gap-y-12 md:grid-cols-2 lg:mt-20 xl:grid-cols-[380px_minmax(0,1fr)_400px] xl:gap-14">
          <div className="md:col-span-2 xl:col-span-1">
            <ArchPhoto />
          </div>
          <Story />
          {(languages.length > 0 || about.certifiedIn.items.length > 0) && <FactCard />}
        </div>
      </div>
    </section>
  )
}
