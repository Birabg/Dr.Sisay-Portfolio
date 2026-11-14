// What the site shows, after hiding unfilled placeholder content.
// On the live site unfilled items are removed; in dev they stay, marked with
// a dashed outline and a "placeholder" tag (the .is-placeholder class).
import { about, contact, experience, journey, moments, now, ui } from '../content'
import { earliest, fullYearsSince } from './dates'
import { isFilled } from './filled'

export const SHOW_PLACEHOLDERS = import.meta.env.DEV

/** Keep an item? Filled items always; unfilled ones only in dev. */
export const keep = (filled: boolean) => filled || SHOW_PLACEHOLDERS
/** Class that marks an unfilled item in dev. */
export const mark = (filled: boolean) => (!filled && SHOW_PLACEHOLDERS ? 'is-placeholder' : '')
/** Keep only the filled strings (all of them in dev). */
export const keepFilled = (values: string[] = []) => values.filter((v) => keep(isFilled(v)))

// Journey: an item needs a title plus a real period or place.
export const journeyItems = journey
  .map((item) => ({
    ...item,
    hasPeriod: isFilled(item.period),
    hasPlace: isFilled(item.place),
    filled: isFilled(item.title) && (isFilled(item.period) || isFilled(item.place)),
  }))
  .filter((item) => keep(item.filled))

// Proud moments: a slide needs a real title (and a real caption if one is given).
export const momentItems = moments
  .map((m) => ({ ...m, filled: isFilled(m.title) && (m.caption === '' || isFilled(m.caption)) }))
  .filter((m) => keep(m.filled))

// Now: cards need a real title and text.
export const nowItems = now.items
  .map((item) => ({ ...item, filled: isFilled(item.title) && isFilled(item.text) }))
  .filter((item) => keep(item.filled))

export const languages = about.languages.filter((l) => keep(isFilled(l.name)))

// Sections that disappear when they have nothing to show, and the nav that follows them.
export const sectionVisible: Record<string, boolean> = {
  '#moments': momentItems.length > 0,
}
export const navItems = ui.nav.filter((l) => sectionVisible[l.href] ?? true)

// "9+" years in practice, from the earliest role start in `experience`.
const firstStart = earliest(experience.flatMap((e) => e.roles.map((r) => r.start)))
export const yearsInPractice = firstStart ? fullYearsSince(firstStart) : 0

// "Download CV" shows only once the file is actually in /public (checked at build time).
export const cvHref = contact.cv && __CV_AVAILABLE__ ? contact.cv : ''

// Institutions in the work history (the ACS fellowship is a credential, not a workplace).
export const institutions = experience.filter((e) => !e.highlight).length

// Section numbers ("01", "02"…) follow the sections actually shown, so hiding one leaves no gap.
const order = ['about', 'journey', 'experience', 'certifications', 'impact', 'moments', 'now', 'contact'] as const
export const sectionNo = Object.fromEntries(
  order.filter((key) => sectionVisible[`#${key}`] ?? true).map((key, i) => [key, String(i + 1).padStart(2, '0')]),
) as Record<(typeof order)[number], string>
