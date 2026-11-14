import { about, contact, sections, type StatementSegment } from '../content'
import { isFilled } from '../lib/filled'
import { languages, mark, sectionNo } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const tileBase =
  'h-full rounded-[28px] border shadow-[0_1px_2px_rgba(27,42,107,0.04),0_24px_48px_-28px_rgba(27,42,107,0.25)] transition-[translate,box-shadow] duration-300 hover:shadow-[0_2px_4px_rgba(27,42,107,0.05),0_36px_64px_-28px_rgba(27,42,107,0.4)] motion-safe:hover:-translate-y-1'
const tileLight = `${tileBase} border-[#E6E9F4] bg-white p-8 sm:p-9`
const tileLabel = 'text-xs font-medium tracking-[0.12em] uppercase'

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

        <div
          className={`mt-16 grid gap-6 md:grid-cols-2 lg:mt-20 ${languages.length > 0 ? 'lg:grid-cols-[1.5fr_1fr_1fr]' : 'lg:grid-cols-[1.5fr_1fr]'}`}
        >
          {/* My story */}
          <Reveal className={languages.length > 0 ? 'md:col-span-2 lg:col-span-1' : ''}>
            <article className={`${tileBase} relative overflow-hidden border-brand-600 bg-brand-600 p-8 text-white sm:p-10 lg:p-12`}>
              <svg aria-hidden="true" viewBox="0 0 52 40" className="absolute top-8 right-8 w-28 text-white/[0.07]" fill="currentColor">
                <path d="M0 40V24.6C0 10.9 6.6 2.7 19.7 0l2.4 5.2C15 7.6 11.4 12.1 11.1 18.7h9.6V40H0Zm29.3 0V24.6C29.3 10.9 35.9 2.7 49 0l2.4 5.2c-7.1 2.4-10.7 6.9-11 13.5H50V40H29.3Z" />
              </svg>
              <span aria-hidden="true" className="absolute -right-20 -bottom-24 h-64 w-64 rounded-full border border-white/10" />
              <span aria-hidden="true" className="absolute -right-36 -bottom-40 h-[26rem] w-[26rem] rounded-full border border-white/[0.07]" />

              <h3 className={`relative ${tileLabel} text-brand-100`}>{about.storyLabel}</h3>
              <div className="relative mt-6 max-w-[38rem] space-y-5 text-lg leading-[1.75] text-brand-50">
                {about.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </article>
          </Reveal>

          {/* Languages */}
          {languages.length > 0 && (
            <Reveal delay={100}>
              <article className={`${tileLight} ${mark(isFilled(about.languages))}`}>
                <span className="grid h-[52px] w-[52px] place-items-center rounded-2xl bg-brand-600 text-white">
                  <Icon name="globe" size={24} />
                </span>
                <h3 className={`mt-8 ${tileLabel} text-muted`}>{about.languagesLabel}</h3>
                <p className="mt-2 font-display text-[34px] leading-tight font-semibold text-ink">
                  {about.languagesValue} {languages.length}
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {languages.map((l) => (
                    <li key={l} className="rounded-full bg-brand-50 px-3.5 py-1.5 text-sm text-brand-600">
                      {l}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          )}

          {/* Credentials */}
          {about.credentials.title && (
            <Reveal delay={200}>
              <article className={tileLight}>
                <span className="grid h-[52px] w-[52px] place-items-center rounded-2xl bg-brand-600 text-white">
                  <Icon name="shieldCheck" size={24} />
                </span>
                <h3 className={`mt-8 ${tileLabel} text-muted`}>{about.credentialsLabel}</h3>
                <p className="mt-2 font-display text-[34px] leading-tight font-semibold text-ink">{about.credentials.title}</p>
                {about.credentials.org && (
                  <p className="mt-1 text-base text-body">
                    {about.credentials.orgUrl ? (
                      <a
                        href={about.credentials.orgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline decoration-brand-200 underline-offset-4 transition-colors hover:text-brand-600 hover:decoration-brand-600"
                      >
                        {about.credentials.org}
                        <Icon name="arrowUpRight" size={15} />
                        <span className="sr-only"> {contact.labels.newTab}</span>
                      </a>
                    ) : (
                      about.credentials.org
                    )}
                  </p>
                )}
                {about.credentials.items.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {about.credentials.items.map((c) => (
                      <li
                        key={c}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F6EE] px-3 py-1.5 text-sm font-medium text-[#146C43]"
                      >
                        <Icon name="check" size={15} strokeWidth={2.4} />
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
