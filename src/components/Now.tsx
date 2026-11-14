import { now, sections } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Now() {
  return (
    <section id="now" aria-labelledby="now-title">
      <div className="mx-auto max-w-[1432px] px-6 py-20 sm:px-10 sm:py-24 lg:py-[150px] xl:px-14">
        <Reveal>
          <SectionHeading id="now-title" number={sections.now.number} eyebrow={sections.now.label} title="What I'm doing right now" />
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {now.map((item, i) => {
            const featured = i === 0
            return (
              <Reveal key={item.label} delay={i * 100}>
                <article
                  className={`flex h-full flex-col gap-3 rounded-2xl p-8 ${
                    featured ? 'bg-brand-600 text-white' : 'border border-line bg-white'
                  }`}
                >
                  <p
                    className={`text-xs font-medium uppercase tracking-[0.08em] ${
                      featured ? 'text-brand-100' : 'text-brand-600'
                    }`}
                  >
                    {item.label}
                  </p>
                  <h3 className={`font-display text-2xl font-semibold ${featured ? 'text-white' : 'text-ink'}`}>{item.title}</h3>
                  <p className={`text-base leading-relaxed ${featured ? 'text-brand-50' : 'text-muted'}`}>
                    {item.text}
                  </p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
