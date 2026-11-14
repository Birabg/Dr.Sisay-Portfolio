import { useEffect, useRef, useState } from 'react'
import { contact, profile, sections } from '../content'
import { isFilled } from '../lib/filled'
import { cvHref, keep, mark, SHOW_PLACEHOLDERS, yearsInPractice, sectionNo } from '../lib/visible'
import Icon from './Icon'
import Reveal from './Reveal'
import { Eyebrow } from './SectionHeading'

const outlinePill =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 text-[15px] font-medium text-white transition-colors hover:border-white hover:bg-white/10'

// Solid white pill: used for LinkedIn when there is no email to lead with.
const primaryPill =
  'inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-brand-600 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.45)] transition-colors hover:bg-brand-50'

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

const emailParts = contact.email
const hasEmail = isFilled(emailParts.user) && isFilled(emailParts.domain)

/** The address is joined in the browser after mount, so it is never one plain string in the HTML or bundle. */
function useEmail() {
  const [email, setEmail] = useState('')
  useEffect(() => {
    if (hasEmail) setEmail([emailParts.user, emailParts.domain].join(String.fromCharCode(64)))
  }, [])
  return email
}

function EmailPill() {
  const email = useEmail()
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
    <div className="mt-10 flex max-w-xl flex-wrap items-center gap-x-4 gap-y-2 rounded-[28px] bg-white p-2 pl-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.45)] sm:pl-6">
      <span className="text-brand-600">
        <Icon name="mail" size={20} />
      </span>
      <a
        href={email ? `mailto:${email}` : undefined}
        className="min-w-0 flex-1 basis-[12rem] py-2 text-base font-medium text-ink [overflow-wrap:anywhere] hover:text-brand-600 sm:text-lg"
      >
        {email || ' '}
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

function ProfileCard() {
  const city = profile.location.split(',')[0].trim()
  return (
    <div className="rounded-[28px] border border-white/[0.18] bg-[#121D4D]/30 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md sm:p-8">
      <div className="flex items-center gap-5">
        {/* Avatar: face crop from the hero cutout */}
        <div aria-hidden="true" className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-full bg-[linear-gradient(160deg,#D9DFF6,#9FAEE6)] ring-4 ring-white">
          {profile.photo && (
            <picture>
              <source srcSet={profile.photoWebpSmall} type="image/webp" />
              <img
                src={profile.photo}
                alt=""
                width={profile.photoWidth}
                height={profile.photoHeight}
                loading="lazy"
                decoding="async"
                className="absolute top-[-20%] left-[-50%] h-auto w-[200%] max-w-none"
              />
            </picture>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight font-semibold text-white">{profile.name}</p>
          <p className="mt-1 text-sm text-brand-50">
            {profile.role} · {city}
          </p>
        </div>
      </div>

      {contact.status && (
        <p className="mt-6 flex items-center gap-3 rounded-2xl bg-white/[0.08] px-4 py-3 text-sm text-white">
          <span aria-hidden="true" className="now-dot h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400" />
          {contact.status}
        </p>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/[0.12] bg-white/[0.06] p-4">
          <dt className="text-xs tracking-[0.1em] text-brand-50 uppercase">{contact.labels.basedIn}</dt>
          <dd className="mt-1 font-display text-lg font-semibold text-white">
            {city}, {contact.labels.country}
          </dd>
        </div>
        <div className="rounded-2xl border border-white/[0.12] bg-white/[0.06] p-4">
          <dt className="text-xs tracking-[0.1em] text-brand-50 uppercase">{contact.labels.experience}</dt>
          <dd className="mt-1 font-display text-lg font-semibold text-white">
            {yearsInPractice}+ {contact.labels.years}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-white">
      <div className="mx-auto max-w-[1432px] px-3 py-20 sm:px-10 sm:py-24 lg:py-[140px] xl:px-14">
        <Reveal>
          <div className="on-dark relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#1B2A6B,#2B3E95_60%,#3A55C4)] px-6 py-14 text-white shadow-[0_50px_100px_-40px_rgba(27,42,107,0.7)] sm:rounded-[40px] sm:px-12 sm:py-16 lg:p-[90px]">
            {/* Decorative rings bleeding off the corners */}
            <span aria-hidden="true" className="absolute -top-40 -left-40 -z-10 h-80 w-80 rounded-full border border-white/10" />
            <span aria-hidden="true" className="absolute -right-32 -bottom-48 -z-10 h-[28rem] w-[28rem] rounded-full border border-white/10" />
            <span aria-hidden="true" className="absolute -right-64 -bottom-80 -z-10 h-[44rem] w-[44rem] rounded-full border border-white/10" />

            <div className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
              <div className="min-w-0">
                <Eyebrow light number={sectionNo.contact} label={sections.contact.label} />
                <h2
                  id="contact-title"
                  className="mt-6 font-display text-[clamp(44px,5.4vw,76px)] leading-[1.02] font-light tracking-[-0.02em]"
                >
                  {contact.heading} <span className="font-semibold">{contact.headingAccent}</span>
                </h2>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#D5DBF5]">
                  {contact.text}
                  {keep(isFilled(contact.replyTime)) && (
                    <>
                      <br />
                      <span className={`text-white ${mark(isFilled(contact.replyTime))}`}>{contact.replyTime}</span>
                    </>
                  )}
                </p>

                {hasEmail ? (
                  <EmailPill />
                ) : (
                  SHOW_PLACEHOLDERS && (
                    <p className="is-placeholder mt-10 max-w-xl rounded-[28px] bg-white/10 px-6 py-4 text-base text-white">
                      Email pill: set contact.email in content.ts (hidden on the live site until then)
                    </p>
                  )
                )}

                <ul className={`flex flex-wrap gap-3 ${hasEmail ? 'mt-6' : 'mt-10'}`}>
                  {contact.linkedin && (
                    <li>
                      <a
                        href={contact.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={hasEmail ? outlinePill : primaryPill}
                      >
                        {contact.labels.linkedin}
                        <Icon name="arrowUpRight" size={16} />
                        <span className="sr-only"> {contact.labels.newTab}</span>
                      </a>
                    </li>
                  )}
                  {contact.telegram && (
                    <li>
                      <a href={contact.telegram} target="_blank" rel="noopener noreferrer" className={outlinePill}>
                        {contact.labels.telegram}
                        <Icon name="arrowUpRight" size={16} />
                        <span className="sr-only"> {contact.labels.newTab}</span>
                      </a>
                    </li>
                  )}
                  {cvHref && (
                    <li>
                      <a href={cvHref} download className={outlinePill}>
                        <Icon name="download" size={16} />
                        {contact.labels.cv}
                      </a>
                    </li>
                  )}
                </ul>
              </div>

              <ProfileCard />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
