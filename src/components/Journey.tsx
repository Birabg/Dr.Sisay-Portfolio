import { journey } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="border-y border-line bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <Reveal>
          <SectionHeading id="journey-title" eyebrow="Journey" title="Where I learned" />
        </Reveal>

        <ol className="relative mt-12 space-y-10 border-l-2 border-brand-100 pl-8 sm:pl-10">
          {journey.map((item, i) => (
            <li key={`${item.title}-${i}`} className="relative">
              <span
                aria-hidden="true"
                className={`absolute top-1.5 -left-[41px] h-4 w-4 rounded-full border-4 border-white sm:-left-[49px] ${
                  i === 0 ? 'bg-brand-600' : 'bg-brand-200'
                }`}
              />
              <Reveal delay={i * 80}>
                <p className="text-sm font-medium text-brand-600">{item.period}</p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-ink sm:text-2xl">{item.title}</h3>
                <p className="mt-1 text-base text-muted">{item.place}</p>
                {item.note && <p className="mt-2 max-w-2xl text-base leading-relaxed text-body">{item.note}</p>}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
