import { certifications, certificationsIntro, sections, type Certification } from '../content'
import { sectionNo } from '../lib/visible'
import Icon from './Icon'
import Monogram from './Monogram'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const lift =
  'transition-[translate,box-shadow] duration-300 motion-safe:hover:-translate-y-1 shadow-[0_1px_2px_rgba(27,42,107,0.04),0_24px_48px_-28px_rgba(27,42,107,0.25)] hover:shadow-[0_2px_4px_rgba(27,42,107,0.05),0_36px_64px_-28px_rgba(27,42,107,0.4)]'

function CertCard({ cert }: { cert: Certification }) {
  const dark = !!cert.featured
  return (
    <article
      className={`relative isolate flex h-full flex-col overflow-hidden rounded-[24px] p-6 sm:p-7 ${lift} ${
        dark ? 'bg-[linear-gradient(135deg,#1B2A6B,#2A3C8F)] text-white' : 'border border-[#E6E9F4] bg-white'
      }`}
    >
      {dark && <span aria-hidden="true" className="absolute -right-16 -bottom-20 -z-10 h-56 w-56 rounded-full border border-white/10" />}

      <div className="flex items-start justify-between gap-4">
        <Monogram short={cert.short} light={dark} size={dark ? 72 : 56} />
        {/* Decorative "credential" seal: no verification claim or link */}
        <span aria-hidden="true" className={dark ? 'text-[#C9D3FF]' : 'text-brand-200'}>
          <Icon name="badgeCheck" size={24} />
        </span>
      </div>

      <h3 className={`mt-6 font-display leading-tight font-semibold ${dark ? 'text-[28px]' : 'text-[21px] text-ink'}`}>{cert.title}</h3>
      {cert.detail && <p className={`mt-1.5 text-sm leading-snug ${dark ? 'text-brand-100' : 'text-muted'}`}>{cert.detail}</p>}
      <p className={`mt-2 text-base ${dark ? 'text-brand-50' : 'text-body'}`}>{cert.issuer}</p>

      {cert.date && (
        <p className="mt-auto pt-6">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium ${
              dark ? 'bg-white/12 text-white' : 'bg-brand-50 text-brand-600'
            }`}
          >
            <Icon name="calendar" size={14} />
            {cert.date}
          </span>
        </p>
      )}
    </article>
  )
}

export default function Certifications() {
  if (!certifications.length) return null
  return (
    <section id="certifications" aria-labelledby="certifications-title" className="bg-white">
      <div className="mx-auto max-w-[1432px] px-6 py-24 sm:px-10 lg:py-[150px] xl:px-14">
        <Reveal className="max-w-2xl">
          <Eyebrow number={sectionNo.certifications} label={sections.certifications.label} />
          <h2
            id="certifications-title"
            className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
          >
            {certificationsIntro.heading} <span className="font-semibold text-brand-600">{certificationsIntro.headingAccent}</span>
          </h2>
          {certificationsIntro.subtitle && <p className="mt-5 text-lg leading-relaxed text-muted">{certificationsIntro.subtitle}</p>}
        </Reveal>

        <ul aria-label={certificationsIntro.listLabel} className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {certifications.map((c, i) => (
            <li key={c.title} className={c.featured ? 'sm:col-span-2' : ''}>
              {/* Stagger: each card a little after the previous one (per row of three) */}
              <Reveal delay={(i % 3) * 90} className="h-full">
                <CertCard cert={c} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
