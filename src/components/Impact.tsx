import { impact, sections } from '../content'
import { joinedGrid, meta } from '../lib/ui'
import { sectionNo } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

export default function Impact() {
  return (
    <section id="impact" aria-labelledby="impact-title" className="relative overflow-hidden bg-[#F6F7FB]">
      <div className="relative mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
          <Reveal className="lg:col-span-6">
            <Eyebrow number={sectionNo.impact} label={sections.impact.label} />
            <h2
              id="impact-title"
              className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              {impact.heading} <span className="font-semibold whitespace-nowrap text-brand-600">{impact.headingAccent}</span>
            </h2>
          </Reveal>

          {/* Two headline numbers, set against the heading */}
          {impact.numbers.length > 0 && (
            <Reveal delay={100} className="lg:col-span-6">
              <dl className="grid grid-cols-2 gap-8">
                {impact.numbers.map((n) => (
                  <div key={n.label} className="flex flex-col-reverse justify-end border-t border-ink/80 pt-5">
                    <dt className="mt-3">
                      <span className="block text-[15px] leading-snug font-medium text-ink">{n.label}</span>
                      {n.note && <span className="mt-1 block text-[13px] leading-snug text-muted">{n.note}</span>}
                    </dt>
                    <dd className="font-display text-[clamp(56px,6vw,88px)] leading-[0.9] font-semibold tracking-[-0.04em] text-brand-600 tabular-nums">
                      {n.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </div>

        {/* Leadership · Research · Community & service, as one joined panel */}
        <Reveal delay={150} className="mt-16 lg:mt-20">
          <div className={`${joinedGrid} lg:grid-cols-3`}>
            {impact.columns.map((col, i) => (
              <article key={col.title} className="bg-white p-7 sm:p-9">
                <p aria-hidden="true" className={`${meta} flex items-center justify-between text-muted`}>
                  <span className="text-brand-600">
                    <Icon name={col.icon} size={20} />
                  </span>
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-5 font-display text-[26px] leading-tight font-semibold tracking-[-0.01em] text-ink">
                  {col.title}
                </h3>
                <ul className="mt-6 border-t border-line">
                  {col.items.map((item) => (
                    <li key={item} className="border-b border-line py-3.5 text-[15px] leading-relaxed text-body last:border-b-0 last:pb-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
