import { Fragment, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { certifications, certificationsIntro as t, contact, issuerNames, organizationLinks, sections, type Certification } from '../content'
import { sectionNo } from '../lib/visible'
import Icon from './Icon'
import Lightbox from './LazyLightbox'
import type { LightboxItem } from './Lightbox'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const MONTHS: Record<string, string> = {
  Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
  Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
}
const longDate = (d: string) => d.replace(/^([A-Z][a-z]{2})\b/, (m) => MONTHS[m] ?? m)
const yearOf = (d?: string) => Number(d?.match(/\b(\d{4})\b/)?.[1]) || undefined
const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '')

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const orgPattern = new RegExp(`(${Object.keys(organizationLinks).map(escapeRe).join('|')})`)

/** Issuer line; organisation names with a website become links (clickable above the card's open button). */
function Issuer({ cert, dark }: { cert: Certification; dark: boolean }) {
  if (!Object.keys(organizationLinks).length) return <>{cert.issuer}</>
  return (
    <>
      {cert.issuer.split(orgPattern).map((part, i) =>
        organizationLinks[part] ? (
          <a
            key={i}
            href={organizationLinks[part]}
            target="_blank"
            rel="noopener noreferrer"
            className={`pointer-events-auto underline underline-offset-4 transition-colors ${
              dark ? 'decoration-white/40 hover:text-white hover:decoration-white' : 'decoration-[#C8CFEA] hover:text-brand-600 hover:decoration-brand-600'
            }`}
          >
            {part}
            <span className="sr-only"> {contact.labels.newTab}</span>
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

const altFor = (c: Certification) => fill(t.altText, { title: c.title, issuer: c.issuer }) + (c.date ? `, ${longDate(c.date)}` : '')

// Only certificates with a photo can be opened; the viewer pages through just those.
const viewable = certifications.filter((c) => c.image)
const viewerItems: LightboxItem[] = viewable.map((c, i) => ({
  src: c.image!.full,
  placeholder: c.image!.thumb,
  width: c.image!.width,
  height: c.image!.height,
  alt: altFor(c),
  title: c.title,
  caption: [c.issuer, c.date].filter(Boolean).join(' · '),
  meta: `${i + 1} / ${viewable.length}`,
  links: [
    ...(c.url ? [{ href: c.url, label: fill(t.learnMore, { acronym: c.acronym }) }] : []),
    ...issuerNames(c.issuer).flatMap((name) => (organizationLinks[name] ? [{ href: organizationLinks[name], label: name }] : [])),
  ],
  newTabLabel: contact.labels.newTab,
}))

const earliestYear = Math.min(...certifications.map((c) => yearOf(c.date) ?? Infinity))

/* ── 3D tilt that follows the cursor (fine pointers only, smoothed with rAF) ─────────── */
function useTilt() {
  const frame = useRef(0)
  const allowed = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !allowed()) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.classList.add('is-tilting')
      el.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(2)}deg`) // max ±5°
      el.style.setProperty('--rx', `${((0.5 - py) * 10).toFixed(2)}deg`)
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
    })
  }
  const onPointerLeave = (e: ReactPointerEvent<HTMLElement>) => {
    cancelAnimationFrame(frame.current)
    const el = e.currentTarget
    el.classList.remove('is-tilting')
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }
  return { onPointerMove, onPointerLeave }
}

/* ── Small parts ───────────────────────────────────────────────────────────────────────── */
function Badge({ acronym, gold = false }: { acronym: string; gold?: boolean }) {
  return (
    <span
      className={`inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl px-3 font-display text-[13px] font-semibold tracking-[0.04em] ${
        gold ? 'border border-[#E8C774] bg-white/10 text-white' : 'bg-brand-600 text-white'
      }`}
    >
      {acronym}
    </span>
  )
}

function DatePill({ date, dark = false }: { date: string; dark?: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 text-[13px] font-medium tabular-nums ${dark ? 'bg-white/12 text-white' : 'bg-brand-50 text-brand-600'}`}>
      {date}
    </span>
  )
}

/** The certificate photo as a sheet of paper in the lower part of the card. */
function Paper({ cert, delay, featured = false }: { cert: Certification; delay: number; featured?: boolean }) {
  const img = cert.image!
  return (
    <span className="cert-paper-in" style={{ transitionDelay: `${delay + 150}ms` } as CSSProperties}>
      <span className={`cert-paper ${featured ? 'is-featured' : img.orientation === 'portrait' ? 'is-portrait' : 'is-landscape'}`}>
        <img src={img.thumb} alt="" width={img.width} height={img.height} loading="lazy" decoding="async" draggable={false} />
      </span>
    </span>
  )
}

function SealOrnament() {
  return (
    <span aria-hidden="true" className="relative block aspect-square w-full">
      <span className="cert-seal-ring" />
      <span className="cert-seal-ring is-inner" />
      <span className="absolute inset-[31%] grid place-items-center rounded-full border border-[#E8C774]/70 bg-[radial-gradient(circle,rgba(232,199,116,0.28),rgba(232,199,116,0.06)_70%)] text-[#E8C774] shadow-[0_0_48px_10px_rgba(232,199,116,0.22)]">
        <Icon name="award" size={34} strokeWidth={1.6} />
      </span>
    </span>
  )
}

/* ── Cards ─────────────────────────────────────────────────────────────────────────────── */
type CardProps = { cert: Certification; delay: number; onOpen?: (el: HTMLElement) => void }

function CertCard({ cert, delay, onOpen }: CardProps) {
  const tilt = useTilt()
  const featured = !!cert.featured
  const hasImage = !!cert.image

  const shell = featured ? 'bg-[linear-gradient(135deg,#1B2A6B,#2B3E95)] text-white' : 'border border-line bg-white text-ink'

  return (
    <article
      {...(hasImage ? tilt : {})}
      data-nav-dark={featured || undefined}
      className={`cert-card group relative isolate flex h-full min-h-[340px] w-full flex-col overflow-hidden rounded-[24px] p-7 text-left lg:min-h-[400px] ${shell} ${
        hasImage ? 'is-interactive cursor-pointer' : ''
      }`}
    >
      {/* Opens the viewer: covers the whole card, under the text (which lets clicks through) */}
      {hasImage && (
        <button
          type="button"
          aria-label={fill(t.viewLabel, { title: cert.title })}
          onClick={(e: ReactMouseEvent<HTMLElement>) => onOpen?.(e.currentTarget)}
          className="cert-open absolute inset-0 z-[3] rounded-[24px]"
        />
      )}
      {/* Featured: two faint rings bleeding off the top-right */}
      {featured && (
        <>
          <span aria-hidden="true" className="absolute -top-28 -right-28 -z-10 h-80 w-80 rounded-full border border-white/10" />
          <span aria-hidden="true" className="absolute -top-44 -right-44 -z-10 h-[30rem] w-[30rem] rounded-full border border-white/[0.06]" />
        </>
      )}

      {/* Top row */}
      <span className="pointer-events-none relative z-[4] flex items-start justify-between gap-4">
        <Badge acronym={cert.acronym} gold={featured} />
        {cert.date && <DatePill date={cert.date} dark={featured} />}
      </span>

      {/* Text: always in the top part, never under the paper */}
      <span className={`pointer-events-none relative z-[4] mt-6 block ${featured ? 'sm:max-w-[55%]' : 'sm:max-w-[72%] lg:max-w-[64%]'}`}>
        <h3
          className={`block font-display tracking-[-0.01em] ${
            featured ? 'text-[clamp(34px,3.4vw,44px)] leading-[1.05] font-semibold' : 'text-[22px] leading-[1.2] font-medium'
          }`}
        >
          {cert.title}
        </h3>
        <span className={`mt-2 block text-[15px] leading-snug ${featured ? 'text-[#C9D1F5]' : 'text-muted'}`}><Issuer cert={cert} dark={featured} /></span>
        {cert.sublabel && <span className={`mt-1 block text-sm leading-snug ${featured ? 'text-[#C9D1F5]' : 'text-muted'}`}>{cert.sublabel}</span>}
        {cert.url && (
          <a
            href={cert.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`pointer-events-auto mt-3 inline-flex items-center gap-1 text-[15px] font-medium underline underline-offset-4 transition-colors ${
              featured ? 'text-white decoration-white/40 hover:decoration-white' : 'text-brand-600 decoration-brand-200 hover:decoration-brand-600'
            }`}
          >
            {fill(t.learnMore, { acronym: cert.acronym })}
            <Icon name="arrowUpRight" size={14} />
            <span className="sr-only"> {contact.labels.newTab}</span>
          </a>
        )}
      </span>

      {hasImage ? (
        <>
          {/* Wash: keeps the paper a background texture at rest (solid top-left, clear by ~60%) */}
          {!featured && (
            <span
              aria-hidden="true"
              className="cert-wash pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(160deg,#fff_0%,#fff_40%,rgba(255,255,255,0)_62%)]"
            />
          )}
          {/* Paper stage: the bottom part of the card, reserved below the text */}
          <span
            aria-hidden="true"
            className={`relative -mx-7 mt-auto -mb-7 block shrink-0 ${
              featured ? 'h-[200px] sm:absolute sm:inset-y-0 sm:right-0 sm:m-0 sm:h-auto sm:w-1/2' : 'h-[150px] lg:h-[180px]'
            }`}
          >
            <Paper cert={cert} delay={delay} featured={featured} />
          </span>
          <span className="cert-glare pointer-events-none absolute inset-0 z-[4]" aria-hidden="true" />
          <span aria-hidden="true" className="cert-view pointer-events-none absolute bottom-6 left-7 z-[4] inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-[13px] font-medium text-white shadow-[0_8px_20px_-8px_rgba(27,42,107,0.6)]">
            <Icon name="eye" size={16} />
            {t.viewCertificate}
            <Icon name="arrowUpRight" size={14} />
          </span>
        </>
      ) : featured ? (
        /* Gold seal on the right (bleeds off the corner on phones) */
        <span className="pointer-events-none absolute -right-10 -bottom-10 w-[180px] opacity-90 sm:top-1/2 sm:right-12 sm:bottom-auto sm:w-[230px] sm:-translate-y-1/2 sm:opacity-100 lg:right-16">
          <SealOrnament />
        </span>
      ) : (
        /* No certificate photo: the acronym as a large outlined watermark */
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -bottom-9 font-display text-[150px] leading-none font-semibold whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1.5px_#E6E9F4]"
        >
          {cert.acronym}
        </span>
      )}
    </article>
  )
}

function SummaryTile({ onViewAll }: { onViewAll: (el: HTMLElement) => void }) {
  return (
    <article className="flex h-full min-h-[340px] flex-col rounded-[24px] border-[1.5px] border-[#C8CFEA] bg-white p-7 lg:min-h-[400px]">
      <p className="flex items-baseline gap-3">
        <span className="font-display text-[64px] leading-none font-medium tracking-[-0.03em] text-brand-600 tabular-nums">
          {certifications.length}
        </span>
        <span className="text-[15px] leading-snug text-muted">
          {t.summaryUnit}
          {Number.isFinite(earliestYear) && (
            <>
              {' '}
              <span aria-hidden="true">·</span> {t.summarySince} {earliestYear}
            </>
          )}
        </span>
      </p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label={t.listLabel}>
        {certifications.map((c) => (
          <li
            key={c.acronym}
            className="rounded-lg border border-[#E1E5F2] bg-white px-2.5 py-1 font-display text-[13px] font-semibold tracking-[0.04em] text-brand-600"
          >
            {c.acronym}
          </li>
        ))}
      </ul>
      {viewable.length > 0 && (
        <button
          type="button"
          onClick={(e) => onViewAll(e.currentTarget)}
          className="group mt-auto inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-brand-600 px-6 text-[15px] font-medium text-white transition-colors hover:bg-brand-700"
        >
          {t.viewAll}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
            →
          </span>
        </button>
      )}
    </article>
  )
}

/* ── Section ───────────────────────────────────────────────────────────────────────────── */
export default function Certifications() {
  const [viewer, setViewer] = useState<number | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  if (!certifications.length) return null

  const open = (cert: Certification | undefined, el: HTMLElement) => {
    const i = cert ? viewable.indexOf(cert) : 0
    if (i < 0) return
    opener.current = el
    setViewer(i)
  }
  const at = viewer ?? 0

  return (
    <section id="certifications" aria-labelledby="certifications-title" className="relative isolate overflow-hidden bg-page">
      {/* Soft periwinkle glow behind the grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[60%] left-1/2 -z-10 h-[75%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(142,162,245,0.28),rgba(142,162,245,0.1)_55%,transparent)]"
      />

      <div className="section-rule mx-auto max-w-[1432px] px-6 py-16 sm:px-10 md:py-20 lg:py-30 xl:px-14">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-7">
            <Eyebrow number={sectionNo.certifications} label={sections.certifications.label} />
            <h2
              id="certifications-title"
              className="mt-6 font-display text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-light tracking-[-0.02em] text-ink"
            >
              {t.heading} <span className="font-semibold text-brand-600">{t.headingAccent}</span>
            </h2>
          </div>
          {t.subtitle && <p className="text-lg leading-relaxed text-muted lg:col-span-5 lg:pb-2">{t.subtitle}</p>}
        </Reveal>

        <ul aria-label={t.listLabel} className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((c, i) => {
            const delay = (i % 3) * 90
            return (
              <li key={c.acronym} className={c.featured ? 'sm:col-span-2' : ''}>
                <Reveal delay={delay} className="h-full">
                  <CertCard cert={c} delay={delay} onOpen={(el) => open(c, el)} />
                </Reveal>
              </li>
            )
          })}
          <li className="sm:col-span-2 lg:col-span-1">
            <Reveal delay={180} className="h-full">
              <SummaryTile onViewAll={(el) => open(undefined, el)} />
            </Reveal>
          </li>
        </ul>
      </div>

      {viewerItems.length > 0 && (
        <Lightbox
          open={viewer !== null}
          item={viewerItems[at]}
          index={at}
          count={viewerItems.length}
          labels={t.viewer}
          atStart={at === 0}
          atEnd={at === viewerItems.length - 1}
          onPrev={() => setViewer((v) => Math.max(0, (v ?? 0) - 1))}
          onNext={() => setViewer((v) => Math.min(viewerItems.length - 1, (v ?? 0) + 1))}
          onClose={() => {
            setViewer(null)
            requestAnimationFrame(() => opener.current?.focus())
          }}
          zoom
          paper
        />
      )}
    </section>
  )
}
