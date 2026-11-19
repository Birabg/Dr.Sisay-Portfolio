import { momentsIntro, sections } from '../content'
import { isFilled } from '../lib/filled'
import { keep, mark, momentItems, sectionNo } from '../lib/visible'
import Carousel, { Picture, type CarouselItem } from './Carousel'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

// With fewer photos than this, a carousel would loop the same few images: show a static grid instead.
const CAROUSEL_MIN = 5

// Staggered grid: each column gets its own frame shape and a small downward offset (desktop)
const FRAMES = ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-[5/6]', 'aspect-[3/4]']
const OFFSETS = ['md:mt-0', 'md:mt-16', 'md:mt-8', 'md:mt-20']

function MomentsGrid({ items }: { items: CarouselItem[] }) {
  const cols = items.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : items.length === 2 ? 'md:grid-cols-2' : items.length >= 3 ? 'md:grid-cols-3' : ''
  return (
    <ul aria-label={momentsIntro.label} className={`mx-auto grid max-w-[1180px] gap-x-6 gap-y-12 lg:gap-x-8 ${cols} ${items.length === 1 ? 'max-w-[420px]' : ''}`}>
      {items.map((item, i) => (
        <li key={item.src} className={`mx-auto w-full max-w-[420px] md:max-w-none ${OFFSETS[i % OFFSETS.length]}`}>
          <Reveal delay={i * 90}>
            <figure>
              <div className={`overflow-hidden rounded-[28px] bg-brand-50 shadow-[0_24px_48px_-28px_rgba(27,42,107,0.45)] ${FRAMES[i % FRAMES.length]}`}>
                <Picture item={item} sizes="(min-width: 1280px) 380px, (min-width: 768px) 31vw, min(420px, calc(100vw - 48px))" />
              </div>
              <figcaption className={`mt-5 ${item.markClass ?? ''}`}>
                {item.showDate !== false && (
                  <p className={`mb-2 inline-flex rounded-full bg-brand-50 px-3 py-1 text-[13px] font-medium text-brand-600 ${item.dateMarkClass ?? ''}`}>
                    {item.date}
                  </p>
                )}
                <h3 className="font-display text-xl leading-snug font-medium text-ink">{item.title}</h3>
                {item.caption && <p className="mt-1.5 text-base leading-relaxed text-body">{item.caption}</p>}
              </figcaption>
            </figure>
          </Reveal>
        </li>
      ))}
    </ul>
  )
}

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
        className="pointer-events-none absolute inset-0 -z-10 tex-dots [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[58%] left-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(142,162,245,0.32),rgba(142,162,245,0.12)_55%,transparent)]"
      />

      <div className="section-rule mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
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

        {items.length >= CAROUSEL_MIN ? (
          <Reveal delay={120} className="mt-12 lg:mt-16">
            <Carousel items={items} labels={momentsIntro} />
          </Reveal>
        ) : (
          <div className="mt-12 lg:mt-16">
            <MomentsGrid items={items} />
          </div>
        )}
      </div>
    </section>
  )
}
