import { contact, experience, experienceIntro, sections, type ExperienceItem, type ExperienceRole } from '../content'
import { earliest, formatDuration, formatMonth, fullYearsSince, monthsBetween } from '../lib/dates'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const cardShadow = 'shadow-[0_1px_2px_rgba(27,42,107,0.04),0_24px_48px_-28px_rgba(27,42,107,0.25)]'
const cardHoverShadow = 'hover:shadow-[0_2px_4px_rgba(27,42,107,0.05),0_36px_64px_-28px_rgba(27,42,107,0.4)]'

/** "Apr 2024 – Present" with machine-readable <time> elements. */
function DateRange({ role }: { role: ExperienceRole }) {
  return (
    <>
      <time dateTime={role.start}>{formatMonth(role.start)}</time>
      {' – '}
      {role.end ? <time dateTime={role.end}>{formatMonth(role.end)}</time> : experienceIntro.presentLabel}
    </>
  )
}

function Monogram({ short, light = false, size = 56 }: { short: string; light?: boolean; size?: number }) {
  // Shrink the type for longer abbreviations so they always fit the tile.
  const fontSize = short.length <= 2 ? 20 : short.length <= 3 ? 17 : short.length <= 4 ? 14 : short.length <= 5 ? 12 : 10.5
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize }}
      className={`grid shrink-0 place-items-center rounded-2xl font-display font-semibold ${short.length > 4 ? "tracking-normal" : "tracking-[0.04em]"} ${
        light ? 'bg-white text-brand-600' : 'bg-brand-600 text-white'
      }`}
    >
      {short}
    </span>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className={`flex flex-col-reverse rounded-2xl border border-[#E6E9F4] bg-white p-4 ${cardShadow}`}>
      <dt className="mt-2 text-xs leading-snug text-muted">{label}</dt>
      <dd className="font-display text-[32px] leading-none font-semibold text-brand-600">{value}</dd>
    </div>
  )
}

function FeaturedCredential({ item }: { item: ExperienceItem }) {
  const role = item.roles[0]
  return (
    <article className="relative isolate overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#1B2A6B,#2A3C8F)] p-7 text-white shadow-[0_1px_2px_rgba(27,42,107,0.06),0_32px_64px_-28px_rgba(27,42,107,0.6)] sm:p-8">
      <span aria-hidden="true" className="absolute -right-16 -bottom-20 -z-10 h-56 w-56 rounded-full border border-white/10" />
      {/* Award icon with a soft glow */}
      <span
        aria-hidden="true"
        className="absolute top-7 right-7 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-[#C9D3FF] shadow-[0_0_32px_6px_rgba(142,162,245,0.35)] ring-1 ring-white/20"
      >
        <Icon name="award" size={22} />
      </span>

      <div className="flex items-center gap-4">
        <Monogram short={item.short} light />
        {item.type && <p className="text-xs font-medium tracking-[0.12em] text-brand-100 uppercase">{item.type}</p>}
      </div>
      <h3 className="mt-6 font-display text-[28px] leading-tight font-semibold">{role.title}</h3>
      <p className="mt-1 text-base text-brand-50">
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            {item.org}
            <Icon name="arrowUpRight" size={15} />
            <span className="sr-only"> {contact.labels.newTab}</span>
          </a>
        ) : (
          item.org
        )}
      </p>
      <p className="mt-5 inline-block rounded-full bg-white/12 px-3 py-1 text-[13px] font-medium text-white">
        <DateRange role={role} />
      </p>
    </article>
  )
}

function OrgCard({ item }: { item: ExperienceItem }) {
  const isCurrent = item.roles.some((r) => r.end === null)
  const multi = item.roles.length > 1

  return (
    <article
      className={`relative h-full rounded-[24px] border border-[#E6E9F4] bg-white p-6 transition-[translate,box-shadow] duration-300 motion-safe:hover:-translate-y-1 sm:p-8 ${cardShadow} ${cardHoverShadow}`}
    >
      {isCurrent && (
        <span
          aria-hidden="true"
          className="absolute top-10 bottom-10 left-0 w-[3px] -translate-x-1/2 rounded-full bg-brand-600/70 shadow-[0_0_14px_1px_rgba(27,42,107,0.28)]"
        />
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start gap-4">
        <Monogram short={item.short} />
        <div className="min-w-0 flex-1 basis-[14rem]">
          <h3 className="font-display text-[22px] leading-snug font-medium text-ink">{item.org}</h3>
          {(item.location || item.type) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
              {item.location && (
                <span className="inline-flex items-start gap-1.5">
                  <span className="mt-[3px] shrink-0 text-brand-600">
                    <Icon name="mapPin" size={15} />
                  </span>
                  <span>{item.location}</span>
                </span>
              )}
              {item.type && (
                <span>
                  {item.location && <span aria-hidden="true">· </span>}
                  {item.type}
                </span>
              )}
            </p>
          )}
        </div>
        {isCurrent && (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E7F6EE] px-3 py-1 text-xs font-medium text-[#146C43]">
            <span aria-hidden="true" className="now-dot h-2 w-2 rounded-full bg-[#1F9D61]" />
            {experienceIntro.presentLabel}
          </span>
        )}
      </div>

      {/* Roles (newest first); several roles are joined by a thin line, LinkedIn-style */}
      <ul className={`relative mt-6 space-y-5 ${multi ? 'pl-6' : ''}`}>
        {multi && <span aria-hidden="true" className="absolute top-2.5 bottom-2.5 left-[4px] w-px bg-[#D9DFF6]" />}
        {item.roles.map((role) => (
          <li key={`${role.title}-${role.start}`} className="relative">
            {multi && (
              <span
                aria-hidden="true"
                className={`absolute top-[7px] -left-6 h-[9px] w-[9px] rounded-full ring-4 ring-white ${
                  role.end === null ? 'bg-brand-600' : 'bg-brand-200'
                }`}
              />
            )}
            <p className="font-semibold text-ink">{role.title}</p>
            <p className="mt-1 text-sm text-muted">
              <DateRange role={role} />
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, </span>
              {formatDuration(monthsBetween(role.start, role.end))}
              {role.mode && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="sr-only">, </span>
                  {role.mode}
                </>
              )}
            </p>
          </li>
        ))}
      </ul>

      {item.skills.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2 border-t border-[#EEF0F6] pt-5">
          {item.skills.map((s) => (
            <li key={s} className="rounded-full bg-brand-50 px-3 py-1 text-[13px] text-brand-600">
              {s}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export default function Experience() {
  const featured = experience.find((e) => e.highlight)
  const list = experience.filter((e) => !e.highlight)

  const allRoles = experience.flatMap((e) => e.roles)
  const first = earliest(allRoles.map((r) => r.start))
  const years = first ? fullYearsSince(first) : 0
  const currentCount = allRoles.filter((r) => r.end === null).length

  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-[#F6F7FB]">
      <div className="mx-auto grid max-w-[1432px] gap-12 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:py-[150px] xl:px-14">
        {/* Left: intro, stats, featured credential (sticky on desktop) */}
        <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
          <Reveal>
            <Eyebrow number={sections.experience.number} label={sections.experience.label} />
            <h2
              id="experience-title"
              className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              {experienceIntro.heading} <span className="font-semibold text-brand-600">{experienceIntro.headingAccent}</span>
            </h2>
            {experienceIntro.subtitle && <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{experienceIntro.subtitle}</p>}
          </Reveal>

          <Reveal delay={100}>
            <dl className="mt-10 grid grid-cols-3 gap-3">
              <Stat value={`${years}+`} label={experienceIntro.stats.years} />
              <Stat value={String(experience.length)} label={experienceIntro.stats.institutions} />
              <Stat value={String(currentCount)} label={experienceIntro.stats.current} />
            </dl>
          </Reveal>

          {featured && (
            <Reveal delay={200} className="mt-6">
              <FeaturedCredential item={featured} />
            </Reveal>
          )}
        </div>

        {/* Right: work history */}
        <ol aria-label={experienceIntro.listLabel} className="space-y-6 lg:col-span-7">
          {list.map((item, i) => (
            <li key={item.org}>
              <Reveal delay={i * 100}>
                <OrgCard item={item} />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
