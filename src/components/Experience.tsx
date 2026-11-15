import { useId, useState } from 'react'
import { contact, experience, experienceIntro, sections, type ExperienceItem, type ExperienceRole } from '../content'
import { formatDuration, formatMonth, monthsBetween } from '../lib/dates'
import { featureSurface, joinedGrid, label, meta, surface } from '../lib/ui'
import { institutions, yearsInPractice as years, sectionNo } from '../lib/visible'
import Icon from './Icon'
import Monogram from './Monogram'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'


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

const VISIBLE_HIGHLIGHTS = 2

function Bullet({ text }: { text: string }) {
  return (
    <li className="relative pl-5">
      <span aria-hidden="true" className="absolute top-[0.6em] left-0 h-1.5 w-1.5 rounded-full bg-brand-600" />
      {text}
    </li>
  )
}

/** A role's highlights: the first two, then "Show more" reveals the rest with a smooth height animation. */
function Highlights({ items = [] }: { items?: string[] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!items.length) return null
  const first = items.slice(0, VISIBLE_HIGHLIGHTS)
  const rest = items.slice(VISIBLE_HIGHLIGHTS)
  return (
    <div className="mt-3 text-base leading-relaxed text-body">
      <ul className="space-y-2">
        {first.map((t) => (
          <Bullet key={t} text={t} />
        ))}
      </ul>
      {rest.length > 0 && (
        <>
          <div
            id={id}
            className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
              open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`}
          >
            <div className="overflow-hidden" inert={!open}>
              <ul className="space-y-2 pt-2">
                {rest.map((t) => (
                  <Bullet key={t} text={t} />
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((v) => !v)}
            className="mt-3 inline-flex min-h-9 items-center gap-1 rounded-full text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            {open ? experienceIntro.showLess : `${experienceIntro.showMore} (${rest.length})`}
            <span className={`transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
              <Icon name="chevronDown" size={16} strokeWidth={2} />
            </span>
          </button>
        </>
      )}
    </div>
  )
}

function Stat({ value, label: text }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse justify-end bg-white p-5">
      <dt className="mt-2 text-[13px] leading-snug text-muted">{text}</dt>
      <dd className="font-display text-[34px] leading-none font-semibold tracking-[-0.02em] text-brand-600 tabular-nums">{value}</dd>
    </div>
  )
}

function FeaturedCredential({ item }: { item: ExperienceItem }) {
  const role = item.roles[0]
  return (
    <article className={`${featureSurface} p-7 sm:p-9`}>
      <div className={`flex items-center justify-between gap-4 ${meta} text-brand-100`}>
        <p className={`${label} flex items-center gap-2`}>
          <Icon name="award" size={16} />
          {item.type ?? item.short}
        </p>
        <p>
          <DateRange role={role} />
        </p>
      </div>
      <h3 className="mt-14 font-display text-[clamp(30px,2.6vw,38px)] leading-[1.1] font-semibold tracking-[-0.01em]">{role.title}</h3>
      <p className="mt-2 text-base text-brand-50">
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex items-center gap-1 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            {item.org}
            <Icon name="arrowUpRight" size={15} />
            <span className="sr-only"> {contact.labels.newTab}</span>
          </a>
        ) : (
          item.org
        )}
      </p>
    </article>
  )
}

function OrgCard({ item }: { item: ExperienceItem }) {
  const isCurrent = item.roles.some((r) => r.end === null)
  const multi = item.roles.length > 1

  return (
    <article className={`${surface} p-6 sm:p-8`}>
      {/* Header */}
      <div className="flex items-start gap-4">
        <Monogram short={item.short} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-display text-[21px] leading-snug font-semibold tracking-[-0.005em] text-ink">{item.org}</h3>
            {isCurrent && (
              <p className={`${meta} inline-flex shrink-0 items-center gap-2 font-medium text-[#146C43]`}>
                <span aria-hidden="true" className="now-dot h-1.5 w-1.5 rounded-full bg-[#1F9D61]" />
                {experienceIntro.presentLabel}
              </p>
            )}
          </div>
          {(item.location || item.type) && (
            <p className="mt-1 text-sm text-muted">
              {item.location}
              {item.location && item.type && <span aria-hidden="true"> · </span>}
              {item.type}
            </p>
          )}
        </div>
      </div>

      {/* Roles (newest first); several roles hang off one thin rule */}
      <ul className={`relative mt-7 space-y-8 border-t border-line pt-7 ${multi ? 'sm:pl-6' : ''}`}>
        {multi && <span aria-hidden="true" className="absolute top-[38px] bottom-3 left-[3px] hidden w-px bg-line sm:block" />}
        {item.roles.map((role) => (
          <li key={`${role.title}-${role.start}`} className="relative">
            {multi && (
              <span
                aria-hidden="true"
                className={`absolute top-[9px] -left-6 hidden h-[7px] w-[7px] rounded-full sm:block ${
                  role.end === null ? 'bg-brand-600' : 'border border-brand-200 bg-white'
                }`}
              />
            )}
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <p className="font-semibold text-ink">{role.title}</p>
              <p className={`${meta} shrink-0 text-muted`}>
                <DateRange role={role} />
                <span aria-hidden="true"> · </span>
                <span className="sr-only">, </span>
                {formatDuration(monthsBetween(role.start, role.end))}
              </p>
            </div>
            <Highlights items={role.highlights} />
          </li>
        ))}
      </ul>

      {item.skills.length > 0 && (
        <ul className="mt-7 flex flex-wrap gap-x-2 gap-y-2 border-t border-line pt-6">
          {item.skills.map((s) => (
            <li key={s} className="rounded-full border border-line px-3 py-1 text-[13px] text-body">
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
  const currentCount = allRoles.filter((r) => r.end === null).length

  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-[#F6F7FB]">
      <div className="mx-auto grid max-w-[1432px] gap-12 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:py-[150px] xl:px-14">
        {/* Left: intro, stats, featured credential (sticky on desktop) */}
        <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
          <Reveal>
            <Eyebrow number={sectionNo.experience} label={sections.experience.label} />
            <h2
              id="experience-title"
              className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              {experienceIntro.heading} <span className="font-semibold text-brand-600">{experienceIntro.headingAccent}</span>
            </h2>
            {experienceIntro.subtitle && <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{experienceIntro.subtitle}</p>}
          </Reveal>

          <Reveal delay={100}>
            <dl className={`mt-10 ${joinedGrid} grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4`}>
              <Stat value={`${years}+`} label={experienceIntro.stats.years} />
              <Stat value={String(institutions)} label={experienceIntro.stats.institutions} />
              <Stat value={String(currentCount)} label={experienceIntro.stats.current} />
              {experienceIntro.extraStat.value && (
                <Stat value={experienceIntro.extraStat.value} label={experienceIntro.extraStat.label} />
              )}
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
