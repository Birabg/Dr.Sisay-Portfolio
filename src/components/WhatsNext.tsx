import { useEffect, useRef, useState } from 'react'
import { about, contact, footer, profile, sections, whatsNext as t } from '../content'
import { formatMonth } from '../lib/dates'
import { isFilled } from '../lib/filled'
import { currentRole, cvHref, navItems, sectionNo, SHOW_PLACEHOLDERS, yearsInPracticeAt } from '../lib/visible'
import { useToday } from '../lib/today'
import FitText from './FitText'
import Icon from './Icon'
import Reveal from './Reveal'

// ── Facts derived from content.ts ───────────────────────────────────
const placeParts = currentRole.location.split(',').map((p) => p.trim())
const city = placeParts[0]
const cityCountry = placeParts.length > 1 ? `${city}, ${placeParts[placeParts.length - 1]}` : city
const lede = t.lede.replace('{areas}', profile.goal.areasLong).replace('{city}', city)
const topLanguages = about.languages
  .filter((l) => isFilled(l.name))
  .slice(0, 3)
  .map((l) => l.name)
  .join(', ')
// Phones: the wordmark splits at its middle space ("Dr. Sisay" / "G. Feyisa").
const wordmarkWords = profile.wordmark.split(' ')
const wordmarkLines = [
  wordmarkWords.slice(0, Math.ceil(wordmarkWords.length / 2)).join(' '),
  wordmarkWords.slice(Math.ceil(wordmarkWords.length / 2)).join(' '),
]

const emailParts = contact.email
const hasEmail = isFilled(emailParts.user) && isFilled(emailParts.domain)

// ── Shared styles ───────────────────────────────────────────────────
const glassPill = 'inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[13px] text-[#E4E8FB]'
const tag = 'inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.16em] uppercase'
const secondaryBtn =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-brand-600/25 px-5 text-[15px] font-medium text-brand-600 transition-colors hover:border-brand-600 hover:bg-brand-50'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers / non-secure contexts
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** The address is joined in the browser after mount, so it is never one plain string in the HTML or bundle. */
function useEmail() {
  const [email, setEmail] = useState('')
  useEffect(() => {
    if (hasEmail) setEmail([emailParts.user, emailParts.domain].join(String.fromCharCode(64)))
  }, [])
  return email
}

// ── 1. Header ───────────────────────────────────────────────────────
function ChapterHeader() {
  return (
    <Reveal className="mx-auto max-w-[980px] text-center">
      <p className="flex items-center justify-center gap-4 text-[13px] font-medium tracking-[0.14em] text-[#AFBBEA] uppercase">
        <span aria-hidden="true" className="font-display text-base font-semibold tracking-normal">
          {sectionNo.whatsNext}
        </span>
        <span aria-hidden="true" className="h-[1.5px] w-10 bg-current sm:w-12" />
        <span>{sections.whatsNext.label}</span>
        <span aria-hidden="true" className="h-[1.5px] w-10 bg-current sm:w-12" />
      </p>
      <h2 id="whats-next-title" className="mt-7 font-display text-[clamp(40px,6.2vw,78px)] leading-[1.04] tracking-[-0.02em]">
        <span className="block font-light text-white">{t.heading}</span>
        <span className="block bg-[linear-gradient(90deg,#D6DEFF,#8EA2F5)] bg-clip-text pb-[0.06em] font-medium text-transparent">
          {t.headingAccent}
        </span>
      </h2>
      <p className="mx-auto mt-7 max-w-[720px] text-[17px] leading-relaxed text-[#B9C3EA] sm:text-[20px]">{lede}</p>
    </Reveal>
  )
}

// ── 2. Now → Next ───────────────────────────────────────────────────
function Connector() {
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center py-2 lg:py-0">
      {/* Horizontal (desktop) and vertical (mobile) dashed lines, gradient green → periwinkle */}
      <svg className="absolute inset-x-0 top-1/2 hidden h-[2px] w-full -translate-y-1/2 lg:block" viewBox="0 0 160 2" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wn-line-h" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#34D399" />
            <stop offset="1" stopColor="#8EA2F5" />
          </linearGradient>
        </defs>
        <line className="wn-dash" x1="0" y1="1" x2="160" y2="1" stroke="url(#wn-line-h)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <svg className="absolute inset-y-0 left-1/2 h-full w-[2px] -translate-x-1/2 lg:hidden" viewBox="0 0 2 96" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wn-line-v" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#34D399" />
            <stop offset="1" stopColor="#8EA2F5" />
          </linearGradient>
        </defs>
        <line className="wn-dash" x1="1" y1="0" x2="1" y2="96" stroke="url(#wn-line-v)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#8EA2F5]/70 bg-[#0F1A47] text-[#D6DEFF] shadow-[0_0_0_6px_rgba(142,162,245,0.08),0_0_28px_rgba(91,115,230,0.45)]">
        <span className="wn-nudge rotate-90 lg:rotate-0">
          <Icon name="chevronRight" size={22} strokeWidth={2} />
        </span>
      </span>
    </div>
  )
}

function Path() {
  return (
    <Reveal className="mt-16 grid grid-cols-1 grid-rows-[auto_96px_auto] lg:mt-[84px] lg:grid-cols-[1fr_160px_1fr] lg:grid-rows-1">
      <article className="rounded-[28px] border border-white/12 bg-white/[0.06] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md sm:p-9">
        <p className={`${tag} text-[#6EE7B7]`}>
          <span aria-hidden="true" className="now-dot h-2 w-2 rounded-full bg-emerald-400" />
          {t.nowTag}
        </p>
        <h3 className="mt-6 font-display text-[clamp(26px,2.4vw,30px)] leading-tight font-medium text-white">{currentRole.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#C9D1F5]">{currentRole.org}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          <li className={`${glassPill} tabular-nums`}>
            {t.sinceLabel} {formatMonth(currentRole.start)}
          </li>
          <li className={glassPill}>{cityCountry}</li>
        </ul>
      </article>

      <Connector />

      <article className="wn-breathe rounded-[28px] border border-[#8EA2F5]/45 bg-[linear-gradient(150deg,rgba(142,162,245,0.22),rgba(91,115,230,0.08))] p-7 backdrop-blur-md sm:p-9">
        <p className={`${tag} text-[#D6DEFF]`}>
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#8EA2F5]" />
          {t.nextTag}
        </p>
        <h3 className="mt-6 font-display text-[clamp(26px,2.4vw,30px)] leading-tight font-medium text-white">{profile.goal.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#DCE2FA]">{profile.goal.areas}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {profile.goal.tags.map((g) => (
            <li key={g} className="inline-flex items-center rounded-full border border-[#8EA2F5]/45 bg-[#8EA2F5]/15 px-3.5 py-1.5 text-[13px] text-white">
              {g}
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  )
}

// ── 3. Connect ──────────────────────────────────────────────────────
function EmailPill({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onCopy = async () => {
    if (!email || !(await copyText(email))) return
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[28px] border border-[#E1E6F5] bg-brand-50 p-2 pl-5 sm:pl-6">
      <span className="text-brand-600">
        <Icon name="mail" size={22} />
      </span>
      <a
        href={email ? `mailto:${email}` : undefined}
        className="min-w-0 flex-1 basis-[12rem] py-2 text-[17px] font-semibold text-ink [overflow-wrap:anywhere] hover:text-brand-600 sm:text-[20px]"
      >
        {email || ' '}
      </a>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? contact.labels.copied : contact.labels.copyAria}
        className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} strokeWidth={2} />
        {copied ? contact.labels.copied : contact.labels.copy}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? contact.labels.copiedAnnouncement : ''}
      </span>
    </div>
  )
}

function ConnectCard() {
  const email = useEmail()
  return (
    <div className="rounded-[32px] bg-white p-7 text-ink shadow-[0_40px_80px_-30px_rgba(4,8,30,0.6)] sm:p-12">
      <p className="mb-4 text-[12px] font-medium tracking-[0.14em] text-muted uppercase">
        {`${contact.label} Dr. ${profile.fullName}`}
      </p>
      <h3 className="font-display text-[clamp(40px,4.4vw,56px)] leading-[1.02] font-light tracking-[-0.02em]">
        {contact.heading} <span className="font-semibold text-brand-600">{contact.headingAccent}</span>
      </h3>
      <p className="mt-4 max-w-md text-[17px] leading-relaxed text-body">{contact.text}</p>

      <div className="mt-7">
        <p className="text-[12px] font-medium tracking-[0.14em] text-muted uppercase">{contact.openToLabel}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {contact.openTo.map((o) => (
            <li key={o} className="rounded-full bg-brand-50 px-3.5 py-1.5 text-[13px] font-medium text-brand-600">
              {o}
            </li>
          ))}
        </ul>
      </div>

      {hasEmail ? (
        <EmailPill email={email} />
      ) : (
        SHOW_PLACEHOLDERS && (
          <p className="is-placeholder mt-9 rounded-[28px] bg-brand-50 px-6 py-4 text-base">
            Email pill: set contact.email in content.ts (hidden on the live site until then)
          </p>
        )
      )}

      <ul className="mt-5 flex flex-wrap gap-3">
        {contact.linkedin && (
          <li>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              {contact.labels.linkedin}
              <Icon name="arrowUpRight" size={16} />
              <span className="sr-only"> {contact.labels.newTab}</span>
            </a>
          </li>
        )}
        {hasEmail && (
          <li>
            <a href={email ? `mailto:${email}` : undefined} className={secondaryBtn}>
              {contact.labels.sendEmail}
              <Icon name="arrowUpRight" size={16} />
            </a>
          </li>
        )}
        {contact.telegram && (
          <li>
            <a href={contact.telegram} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              {contact.labels.telegram}
              <Icon name="arrowUpRight" size={16} />
              <span className="sr-only"> {contact.labels.newTab}</span>
            </a>
          </li>
        )}
        {cvHref && (
          <li>
            <a href={cvHref} download className={secondaryBtn}>
              <Icon name="download" size={16} />
              {contact.labels.cv}
            </a>
          </li>
        )}
      </ul>
    </div>
  )
}

function ProfileCard() {
  const yearsInPractice = yearsInPracticeAt(useToday())
  const facts = [
    { label: contact.labels.basedIn, value: cityCountry },
    { label: contact.labels.experience, value: `${yearsInPractice}+ ${contact.labels.years}` },
    { label: contact.labels.languages, value: topLanguages },
  ]
  return (
    <div className="wn-photo-card relative isolate flex flex-col overflow-hidden rounded-[32px] border border-white/12 bg-white/[0.06] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:p-10">
      <p className="relative z-10 text-[12px] font-medium tracking-[0.16em] text-[#C9D1F5] uppercase">{profile.name}</p>
      <p className="relative z-10 mt-2 font-display text-[clamp(24px,2.4vw,28px)] leading-tight font-medium text-white">
        {profile.role}, {profile.postNominals}
      </p>

      {/* Back to front: halo → white circle → outer ring → cutout photo (all behind the text) */}
      <div aria-hidden="true" className="wn-halo pointer-events-none absolute -right-24 -bottom-28 -z-10 rounded-full" />
      {profile.photo && (
        <>
          <div aria-hidden="true" className="wn-circle pointer-events-none absolute -z-10 rounded-full" />
          <div aria-hidden="true" className="wn-ring pointer-events-none absolute -z-10 rounded-full" />
        </>
      )}
      {profile.photo && (
        <picture>
          <source
            srcSet={`${profile.photoAvifSmall} 360w, ${profile.photoAvifMedium} 540w, ${profile.photoAvif} ${profile.photoWidth}w`}
            sizes="240px"
            type="image/avif"
          />
          <source
            srcSet={`${profile.photoWebpSmall} 360w, ${profile.photoWebpMedium} 540w, ${profile.photoWebp} ${profile.photoWidth}w`}
            sizes="240px"
            type="image/webp"
          />
          <img
            src={profile.photo}
            alt=""
            width={profile.photoWidth}
            height={profile.photoHeight}
            loading="lazy"
            decoding="async"
            className="wn-photo pointer-events-none absolute right-0 bottom-0 -z-10 w-auto max-w-none drop-shadow-[0_24px_40px_rgba(4,8,30,0.55)]"
          />
        </picture>
      )}

      <dl className="wn-facts relative z-10 mt-auto space-y-4 pt-10">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-[11px] font-medium tracking-[0.16em] text-[#AFBBEA] uppercase">{f.label}</dt>
            <dd className="mt-1 font-display text-[17px] leading-snug font-semibold text-white">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Connect() {
  return (
    <Reveal className="mt-20 grid grid-cols-1 gap-7 lg:mt-[110px] xl:grid-cols-[1.25fr_1fr]">
      <ConnectCard />
      <ProfileCard />
    </Reveal>
  )
}

// ── 4. Footer ───────────────────────────────────────────────────────
// pr cancels the trailing negative letter-spacing, so the last glyph ends exactly at the right edge
const wordmarkFont = 'font-display font-semibold tracking-[-0.04em] pr-[0.04em]'
// pb: room for descenders ("y"), which background-clip: text would otherwise cut off
const wordmarkFill = 'bg-[linear-gradient(180deg,rgba(214,222,255,0.22),rgba(214,222,255,0))] bg-clip-text pb-[0.14em] text-transparent'

function PanelFooter() {
  const year = useToday().getFullYear()
  return (
    <footer className="mt-20 lg:mt-28">
      {/* Same width as the footer bar below, so its edges line up with the © text and "Back to top" */}
      <Reveal className="overflow-visible">
        <div aria-hidden="true" className="wn-wordmark overflow-visible select-none">
          <div className="max-[479px]:hidden">
            <FitText text={profile.wordmark} fontClassName={wordmarkFont} className={wordmarkFill} />
          </div>
          <div className="space-y-1 min-[480px]:hidden">
            {wordmarkLines.map((line) => (
              <FitText key={line} text={line} fontClassName={wordmarkFont} className={wordmarkFill} />
            ))}
          </div>
        </div>
      </Reveal>
      <div className="flex flex-col items-center gap-5 border-t border-white/10 py-8 text-sm text-[#C9D1F5] md:flex-row md:justify-between">
        <p className="text-center">
          {`© ${year} Dr. ${profile.fullName} (${profile.name.replace(/^Dr. /, '')}), ${profile.postNominals}`}
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {navItems.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#top" className="group inline-flex items-center gap-3 font-medium text-white">
          {footer.backToTop}
          <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/20 bg-white/[0.06] transition-colors group-hover:border-white/60 group-hover:bg-white/15">
            <Icon name="arrowUp" size={18} />
          </span>
        </a>
      </div>
    </footer>
  )
}

/** Closing chapter: where he is now → what's next → how to reach him, with the site footer at its bottom. */
export default function WhatsNext() {
  return (
    <div className="px-3 pt-6 pb-3 sm:px-6 sm:pb-6">
      <div className="on-dark relative isolate overflow-hidden rounded-[32px] bg-[#0F1A47] text-white sm:rounded-[44px]">
        {/* Depth: line grid fading from the top centre + two glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 tex-grid-light [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -top-[620px] left-1/2 -z-10 h-[1200px] w-[1400px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(70,96,220,0.5),rgba(70,96,220,0.16)_55%,transparent)]" />
        <div aria-hidden="true" className="pointer-events-none absolute top-[38%] -right-[420px] -z-10 h-[1000px] w-[1000px] rounded-full bg-[radial-gradient(closest-side,rgba(59,91,219,0.28),rgba(59,91,219,0.09)_55%,transparent)]" />

        <div className="mx-auto max-w-[1432px] px-5 sm:px-10 xl:px-14">
          <section id="whats-next" aria-labelledby="whats-next-title" className="pt-20 sm:pt-24 lg:pt-32">
            <ChapterHeader />
            <Path />
            <Connect />
          </section>
          <PanelFooter />
        </div>
      </div>
    </div>
  )
}
