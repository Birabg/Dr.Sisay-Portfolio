import { now, sections } from '../content'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const firstYear = (s: string) => s.match(/\b(\d{4})\b/)?.[1]

export default function Now() {
  const { current } = now
  const ghostYear = firstYear(current.since)

  return (
    <section id="now" aria-labelledby="now-title" className="bg-white px-3 sm:px-6">
      <div className="on-dark relative isolate overflow-hidden rounded-[32px] bg-[#121D4D] text-white sm:rounded-[44px]">
        {/* Depth: line grid fading from the top centre + two soft glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] bg-center [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -top-56 -left-48 -z-10 h-[640px] w-[640px] rounded-full bg-[#5B73E6] opacity-45 blur-[140px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-48 -bottom-64 -z-10 h-[680px] w-[680px] rounded-full bg-[#3B5BDB] opacity-30 blur-[140px]" />

        <div className="mx-auto max-w-[1432px] px-5 py-20 sm:px-10 sm:py-24 lg:py-[140px] xl:px-14">
          {/* Header row */}
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow light number={sections.now.number} label={sections.now.label} />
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
            {now.updated && (
              <p className="inline-flex items-center gap-2.5 self-start rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#C3CBEB] backdrop-blur-md md:self-auto">
                <span aria-hidden="true" className="now-dot h-2 w-2 rounded-full bg-emerald-400" />
                {now.updatedLabel} {now.updated}
              </p>
            )}
          </Reveal>

          {/* Bento */}
          <div className="mt-14 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[auto_auto]">
            {/* Featured: current role */}
            <Reveal className="lg:row-span-2">
              <article className="relative isolate flex h-full flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#F7F8FD,#E4E9FB)] p-8 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] sm:p-10 lg:p-12">
                {ghostYear && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -bottom-20 -z-10 font-display text-[clamp(160px,18vw,260px)] leading-none font-semibold text-transparent select-none [-webkit-text-stroke:1.5px_rgba(27,42,107,0.1)]"
                  >
                    {ghostYear}
                  </span>
                )}

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
                      <Icon name="briefcase" size={24} />
                    </span>
                    <p className="text-xs font-medium tracking-[0.12em] text-muted uppercase">{now.currentLabel}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E7F6EE] px-3 py-1.5 text-xs font-medium tracking-[0.12em] text-[#146C43] uppercase">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#1F9D61]" />
                    {now.currentBadge}
                  </span>
                </div>

                <h3 className="mt-10 font-display text-[clamp(28px,2.6vw,40px)] leading-[1.12] tracking-[-0.01em] lg:mt-14">
                  <span className="block font-semibold text-ink">{current.position}</span>
                  <span className="block font-light text-brand-600">
                    {now.atLabel} {current.place}
                  </span>
                </h3>
                {current.text && <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-body">{current.text}</p>}

                <ul className="mt-8 flex flex-wrap gap-2.5 lg:mt-auto lg:pt-10">
                  {current.location && (
                    <li className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-ink shadow-[0_1px_2px_rgba(27,42,107,0.06)] ring-1 ring-[#E6E9F4]">
                      <span className="text-brand-600">
                        <Icon name="mapPin" size={16} />
                      </span>
                      {current.location}
                    </li>
                  )}
                  {current.since && (
                    <li className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-ink shadow-[0_1px_2px_rgba(27,42,107,0.06)] ring-1 ring-[#E6E9F4]">
                      <span className="text-brand-600">
                        <Icon name="calendar" size={16} />
                      </span>
                      {now.sinceLabel} {current.since}
                    </li>
                  )}
                </ul>
              </article>
            </Reveal>

            {/* Glass cards */}
            {now.items.map((item, i) => (
              <Reveal key={item.label} delay={120 + i * 120}>
                <article className="h-full rounded-[28px] border border-white/10 bg-white/5 p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-colors duration-300 hover:border-white/25 sm:p-9">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
                      <Icon name={item.icon} size={22} />
                    </span>
                    <p className="text-xs font-medium tracking-[0.12em] text-[#C3CBEB] uppercase">{item.label}</p>
                  </div>
                  <h3 className="mt-7 font-display text-[clamp(26px,2.2vw,30px)] leading-tight font-medium text-white">{item.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-[#C3CBEB]">{item.text}</p>
                  {item.tags && item.tags.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {item.tags.map((t, j) => (
                        <li key={`${t}-${j}`} className="rounded-full border border-white/15 px-3 py-1 text-xs text-[#DCE2FA]">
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
