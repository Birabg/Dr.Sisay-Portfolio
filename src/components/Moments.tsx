import { momentsIntro, sections } from '../content'
import { isFilled } from '../lib/filled'
import { keep, mark, momentItems, sectionNo } from '../lib/visible'
import Carousel, { type CarouselItem } from './Carousel'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

export default function Moments() {
  // Slides whose title/caption are still placeholders are hidden (shown marked in dev).
  // With no slides left, the whole section (and its nav link) disappears.
  if (!momentItems.length) return null
  const items: CarouselItem[] = momentItems.map((m) => ({
    ...m,
    markClass: mark(m.filled),
    showDate: m.date !== '' && keep(isFilled(m.date)), // an empty date is simply left off
    dateMarkClass: mark(isFilled(m.date)),
  }))
  return (
    <section id="moments" aria-labelledby="moments-title" className="relative isolate overflow-hidden bg-page">
      {/* Dot-grid texture and a soft periwinkle glow behind the carousel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(27,42,107,0.1)_1px,transparent_1.5px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[58%] left-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(142,162,245,0.32),rgba(142,162,245,0.12)_55%,transparent)]"
      />

      <div className="section-rule mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-28 xl:px-14">
        <Reveal className="text-center">
          <Eyebrow center number={sectionNo.moments} label={sections.moments.label} />
          <h2
            id="moments-title"
            className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
          >
            {momentsIntro.heading} <span className="font-semibold text-brand-600">{momentsIntro.headingAccent}</span>
          </h2>
          {momentsIntro.subtitle && <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">{momentsIntro.subtitle}</p>}
        </Reveal>

        <Reveal delay={120} className="mt-14 lg:mt-20">
          <Carousel items={items} labels={momentsIntro} />
        </Reveal>
      </div>
    </section>
  )
}
