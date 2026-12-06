import { practice, sections } from '../content'
import { sectionNo } from '../lib/visible'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

/** Areas of practice: heading + count on the left, a numbered two-column index on the right. */
export default function Practice() {
  const areas = practice.areas.filter(Boolean)
  const trainings = practice.trainings.filter(Boolean)
  if (!areas.length) return null

  return (
    <section id="practice" aria-labelledby="practice-title" className="relative isolate overflow-hidden bg-page">
      {/* Background photo, washed with the page colour so the text stays readable */}
      <img
        src="/practice/surgeon-operating.webp"
        alt=""
        width={1280}
        height={853}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-page/85" />
      <div className="section-rule relative mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Eyebrow number={sectionNo.practice} label={sections.practice.label} />
              <h2
                id="practice-title"
                className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
              >
                {practice.heading} <span className="font-semibold text-brand-600">{practice.headingAccent}</span>
              </h2>
              {practice.subtitle && <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{practice.subtitle}</p>}
              <p className="mt-10 flex items-baseline gap-3">
                <span className="font-display text-[clamp(56px,6vw,88px)] leading-none font-light tracking-[-0.02em] text-brand-600 tabular-nums">
                  {areas.length}
                </span>
                <span className="text-[15px] text-muted">{practice.countLabel}</span>
              </p>
              {trainings.length > 0 && (
                <div className="mt-10 max-w-md border-t border-line pt-6">
                  <h3 className="text-[13px] font-semibold tracking-[0.14em] text-muted uppercase">{practice.trainingsLabel}</h3>
                  <ol className="mt-4 space-y-3">
                    {trainings.map((t, i) => (
                      <li key={t} className="flex items-baseline gap-4">
                        <span aria-hidden="true" className="w-6 shrink-0 font-display text-[15px] font-semibold text-brand-600 tabular-nums">
                          {i + 1}.
                        </span>
                        <span className="font-display text-[20px] leading-snug text-ink">{t}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </Reveal>

          <ol className="grid content-start sm:grid-cols-2 sm:gap-x-10 lg:col-span-7">
            {areas.map((area, i) => (
              <li key={area}>
                <Reveal delay={(i % 2) * 70} className="flex h-full items-baseline gap-5 border-t border-line py-5 sm:py-6">
                  <span aria-hidden="true" className="w-7 shrink-0 font-display text-[15px] font-semibold text-brand-600 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-[21px] leading-snug text-ink sm:text-[22px]">{area}</span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
