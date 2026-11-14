import { contact, profile, sections } from '../content'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const outline =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-[#5a6385] px-5 text-[15px] font-medium text-white transition-colors hover:border-white'

export default function Contact() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact" aria-labelledby="contact-title" className="on-dark bg-ink text-white">
      <div className="mx-auto flex max-w-[1432px] flex-col gap-10 px-6 py-20 sm:px-10 sm:py-24 xl:px-14 md:flex-row md:items-end md:justify-between">
        <Reveal className="max-w-xl">
          <SectionHeading id="contact-title" number={sections.contact.number} eyebrow={sections.contact.label} title={contact.heading} light />
          <p className="mt-4 text-lg leading-relaxed text-[#c9cee0]">{contact.text}</p>
        </Reveal>

        <Reveal delay={100}>
          <ul className="flex flex-wrap gap-3">
            {contact.email && (
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-ink transition-colors hover:bg-brand-50"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                  {contact.email}
                </a>
              </li>
            )}
            {contact.linkedin && (
              <li>
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={outline}>
                  LinkedIn
                </a>
              </li>
            )}
            {contact.telegram && (
              <li>
                <a href={contact.telegram} target="_blank" rel="noopener noreferrer" className={outline}>
                  Telegram
                </a>
              </li>
            )}
            {contact.cv && (
              <li>
                <a href={contact.cv} download className={outline}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                  </svg>
                  Download CV
                </a>
              </li>
            )}
          </ul>
        </Reveal>
      </div>

      <div className="mx-auto max-w-[1432px] border-t border-[#2a3150] px-6 py-6 sm:px-10 xl:px-14 text-sm text-[#a9afc6]">
        © {year} {profile.name}
      </div>
    </footer>
  )
}
