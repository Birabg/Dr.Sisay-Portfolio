import { impact, sections } from '../content'
import { sectionNo } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

export default function Impact() {
  return (
    <section id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-[#F6F7FB]">
      <div className="relative mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <Reveal className="max-w-3xl">
          <Eyebrow number={sectionNo.impact} label={sections.impact.label} />
          <h2
            id="impact-title"
            className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
          >
            {impact.heading} <span className="font-semibold whitespace-nowrap text-brand-600">{impact.headingAccent}</span>
          </h2>
        </Reveal>

        {/* Two headline numbers */}
        {impact.numbers.length > 0 && (
          <dl className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16">
            {impact.numbers.map((n, i) => (
              <Reveal key={n.label} delay={i * 100}>
                <div className="flex h-full flex-col-reverse justify-end border-t-2 border-brand-600 pt-6">
                  <dt className="mt-3">
                    <span className="block text-lg font-medium text-ink">{n.label}</span>
                    {n.note && <span className="mt-1 block text-sm text-muted">{n.note}</span>}
                  </dt>
                  <dd className="font-display text-[clamp(64px,7vw,104px)] leading-none font-semibold tracking-[-0.03em] text-brand-600">
                    {n.value}
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
        )}

        {/* Three columns: leadership, research, community & service */}
        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-3">
          {impact.columns.map((col, i) => (
            <Reveal key={col.title} delay={i * 100} className="h-full">
              <article className="h-full rounded-[28px] border border-[#E6E9F4] bg-white p-8 shadow-[0_1px_2px_rgba(27,42,107,0.04),0_24px_48px_-28px_rgba(27,42,107,0.25)] sm:p-9">
                <span className="grid h-[52px] w-[52px] place-items-center rounded-2xl bg-brand-600 text-white">
                  <Icon name={col.icon} size={24} />
                </span>
                <h3 className="mt-7 font-display text-[26px] leading-tight font-semibold text-ink">{col.title}</h3>
                <ul className="mt-5 space-y-3 text-base leading-relaxed text-body">
                  {col.items.map((item) => (
                    <li key={item} className="relative pl-5">
                      <span aria-hidden="true" className="absolute top-[0.6em] left-0 h-1.5 w-1.5 rounded-full bg-brand-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
