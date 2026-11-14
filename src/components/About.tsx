import { about } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 md:grid-cols-3 md:gap-12">
        <Reveal>
          <SectionHeading id="about-title" eyebrow="About" title={about.heading} />
        </Reveal>
        <Reveal className="md:col-span-2" delay={100}>
          <div className="space-y-5 text-lg leading-relaxed text-body">
            {about.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {about.facts.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-3">
              {about.facts
                .filter((f) => f.value)
                .map((f) => (
                  <li key={f.label} className="rounded-full bg-white px-4 py-2 text-sm text-ink ring-1 ring-line">
                    <span className="font-medium">{f.label}:</span> {f.value}
                  </li>
                ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  )
}
