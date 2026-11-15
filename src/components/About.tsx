import { about, sections, type StatementSegment } from '../content'
import { isFilled } from '../lib/filled'
import { label, meta, surface } from '../lib/ui'
import { languages, mark, sectionNo } from '../lib/visible'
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
      // #7E86A6: lightest grey that still passes 3:1 for large text on #F6F7FB
      return <span className="text-[#7E86A6]">{s.text}</span>
    default:
      return <>{s.text}</>
  }
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-[#F6F7FB]">
      {/* Dot-grid texture, fading out towards the top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(27,42,107,0.1)_1px,transparent_1.5px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_top_right,black_15%,transparent_65%)]"
      />

      <div className="relative mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <Reveal>
          <Eyebrow id="about-title" asHeading number={sectionNo.about} label={sections.about.label} suffix={about.heading} />
        </Reveal>

        <Reveal delay={80}>
          <p className="mt-10 max-w-[1180px] font-display text-[clamp(32px,3.4vw,56px)] leading-[1.22] font-light tracking-[-0.02em] text-ink">
            {about.statement.map((s, i) => (
              <Segment key={i} s={s} />
            ))}
          </p>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          {/* My story: editorial column with a brand rule, not a box */}
          <Reveal className="lg:col-span-7">
            <article className="border-l-2 border-brand-600 pl-6 sm:pl-8">
              <h3 className={`${label} text-brand-600`}>{about.storyLabel}</h3>
              <div className="mt-6 max-w-[40rem] space-y-6 text-lg leading-[1.8] text-body">
                {about.paragraphs.map((p, i) => (
                  <p key={i} className={i === 0 ? 'text-xl leading-[1.7] text-ink' : ''}>
                    {p}
                  </p>
                ))}
              </div>
            </article>
          </Reveal>

          {/* Fact sheet: languages + certifications in one card, split by hairlines */}
          {(languages.length > 0 || about.certifiedIn.items.length > 0) && (
            <Reveal delay={100} className="lg:col-span-5">
              <div className={`${surface} divide-y divide-line`}>
                {languages.length > 0 && (
                  <section aria-labelledby="about-languages" className="p-7 sm:p-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 id="about-languages" className={`${label} text-muted`}>
                        {about.languagesLabel}
                      </h3>
                      <p className={`${meta} text-muted`}>
                        {about.languagesValue} {languages.length}
                      </p>
                    </div>
                    <ul className="mt-4">
                      {languages.map((l) => (
                        <li
                          key={l.name}
                          className={`flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-b-0 last:pb-0 ${mark(isFilled(l.name))}`}
                        >
                          <span className="font-display text-[19px] font-medium text-ink">{l.name}</span>
                          {l.level && (
                            <span className="text-sm text-muted capitalize">
                              <span className="sr-only">, </span>
                              {l.level}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {about.certifiedIn.items.length > 0 && (
                  <section aria-labelledby="about-certified" className="p-7 sm:p-8">
                    <h3 id="about-certified" className={`${label} text-muted`}>
                      {about.certifiedIn.label}
                    </h3>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {about.certifiedIn.items.map((c) => (
                        <li
                          key={c}
                          className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-1.5 text-sm font-semibold tracking-[0.04em] text-brand-600"
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={about.certifiedIn.href}
                      className="group mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-brand-600 hover:text-brand-700"
                    >
                      <span className="underline decoration-brand-200 underline-offset-4 group-hover:decoration-brand-600">
                        {about.certifiedIn.linkLabel}
                      </span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </a>
                  </section>
                )}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
