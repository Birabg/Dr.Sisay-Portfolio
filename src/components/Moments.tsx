import { moments, momentsIntro, sections } from '../content'
import Carousel from './Carousel'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

export default function Moments() {
  if (!moments.length) return null
  return (
    <section id="moments" aria-labelledby="moments-title" className="relative isolate overflow-hidden bg-white">
      {/* Dot-grid texture and a soft periwinkle glow behind the carousel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(27,42,107,0.1)_1px,transparent_1.5px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[58%] left-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(142,162,245,0.32),rgba(142,162,245,0.12)_55%,transparent)]"
      />

      <div className="mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <Reveal className="text-center">
          <Eyebrow center number={sections.moments.number} label={sections.moments.label} />
          <h2
            id="moments-title"
            className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
          >
            {momentsIntro.heading} <span className="font-semibold text-brand-600">{momentsIntro.headingAccent}</span>
          </h2>
          {momentsIntro.subtitle && <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">{momentsIntro.subtitle}</p>}
        </Reveal>

        <Reveal delay={120} className="mt-14 lg:mt-20">
          <Carousel items={moments} labels={momentsIntro} />
        </Reveal>
      </div>
    </section>
  )
}
