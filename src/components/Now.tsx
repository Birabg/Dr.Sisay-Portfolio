import { contact, now, sections } from '../content'
import { label, meta } from '../lib/ui'
import { isFilled } from '../lib/filled'
import { keep, keepFilled, mark, nowItems, sectionNo } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

export default function Now() {
  const { current } = now
  const updatedFilled = isFilled(now.updated)
  const textFilled = isFilled(current.text)
  // Bento: featured card spans two rows only when there are two side cards.
  const grid =
    nowItems.length >= 2
      ? 'lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[auto_auto]'
      : nowItems.length === 1
        ? 'lg:grid-cols-[1.25fr_1fr]'
        : ''

  return (
    <section id="now" aria-labelledby="now-title" className="bg-white px-3 sm:px-6">
      <div className="on-dark relative isolate overflow-hidden rounded-[32px] bg-[#121D4D] text-white sm:rounded-[44px]">
        {/* Depth: line grid fading from the top centre + two soft glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] bg-center [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -top-[364px] -left-[332px] -z-10 h-[920px] w-[920px] rounded-full bg-[radial-gradient(closest-side,rgba(91,115,230,0.45),rgba(91,115,230,0.16)_55%,transparent)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-[332px] -bottom-[396px] -z-10 h-[960px] w-[960px] rounded-full bg-[radial-gradient(closest-side,rgba(59,91,219,0.3),rgba(59,91,219,0.1)_55%,transparent)]" />

        <div className="mx-auto max-w-[1432px] px-5 py-20 sm:px-10 sm:py-24 lg:py-[140px] xl:px-14">
          {/* Header row */}
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow light number={sectionNo.now} label={sections.now.label} />
              <h2
                id="now-title"
                className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-white"
              >
                {now.heading}{' '}
                <span className="bg-[linear-gradient(90deg,#C9D3FF,#8EA2F5)] bg-clip-text font-semibold text-transparent">
                  {now.headingAccent}
                </span>
              </h2>
            </div>
            {keep(updatedFilled) && (
              <p className={`inline-flex items-center gap-2.5 self-start rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-sm text-[#E4E8FB] backdrop-blur-md md:self-auto ${mark(updatedFilled)}`}>
                <span aria-hidden="true" className="now-dot h-2 w-2 rounded-full bg-emerald-400" />
                {now.updatedLabel} {now.updated}
              </p>
            )}
          </Reveal>

          {/* Bento */}
          <div className={`mt-14 grid grid-cols-1 gap-6 lg:mt-20 ${grid}`}>
            {/* Featured: current role */}
            <Reveal className={nowItems.length >= 2 ? 'lg:row-span-2' : ''}>
              <article className="flex h-full flex-col rounded-[20px] bg-white p-8 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-10 lg:p-12">
                
                <div className={`flex flex-wrap items-center justify-between gap-4 ${meta}`}>
                  <p className={`${label} text-muted`}>{now.currentLabel}</p>
                  <p className="inline-flex items-center gap-2 font-medium text-[#146C43]">
                    <span aria-hidden="true" className="now-dot h-1.5 w-1.5 rounded-full bg-[#1F9D61]" />
                    {now.currentBadge}
                  </p>
                </div>

                <h3 className="mt-10 font-display text-[clamp(28px,2.6vw,40px)] leading-[1.12] tracking-[-0.01em] lg:mt-14">
                  <span className="block font-semibold text-ink">{current.position}</span>
                  <span className="block font-light text-brand-600">
                    {now.atLabel} {current.place}
                  </span>
                </h3>
                {current.text !== '' && keep(textFilled) && (
                  <p className={`mt-5 max-w-[34rem] text-[17px] leading-relaxed text-body ${mark(textFilled)}`}>{current.text}</p>
                )}

                {/* Pushes the meta row to the bottom of the tall card */}
                <div aria-hidden="true" className="min-h-10 flex-1" />
                <dl className="grid grid-cols-2 border-t border-line pt-6">
                  {current.location && (
                    <div>
                      <dt className={`${label} text-muted`}>{contact.labels.basedIn}</dt>
                      <dd className="mt-1.5 text-[15px] font-medium text-ink">{current.location}</dd>
                    </div>
                  )}
                  {current.since && (
                    <div className="border-l border-line pl-6">
                      <dt className={`${label} text-muted`}>{now.sinceLabel}</dt>
                      <dd className="mt-1.5 text-[15px] font-medium text-ink tabular-nums">{current.since}</dd>
                    </div>
                  )}
                </dl>
              </article>
            </Reveal>

            {/* Glass cards */}
            {nowItems.map((item, i) => (
              <Reveal key={item.label} delay={120 + i * 120}>
                <article className={`flex h-full flex-col rounded-[20px] border border-white/12 bg-white/[0.04] p-8 ${mark(item.filled)} sm:p-9`}>
                  <p className={`${label} flex items-center gap-2 text-[#DCE2FA]`}>
                    <Icon name={item.icon} size={16} />
                    {item.label}
                  </p>
                  <h3 className="mt-10 font-display text-[clamp(24px,2vw,28px)] leading-tight font-semibold tracking-[-0.01em] text-white">{item.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-[#E4E8FB]">{item.text}</p>
                  {keepFilled(item.tags).length > 0 && (
                    <ul className="mt-auto flex flex-wrap gap-2 pt-6">
                      {keepFilled(item.tags).map((t, j) => (
                        <li key={`${t}-${j}`} className={`rounded-full border border-white/20 px-3 py-1 text-[13px] text-[#E4E8FB] ${mark(isFilled(t))}`}>
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
