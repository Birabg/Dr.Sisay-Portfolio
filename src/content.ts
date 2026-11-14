// ─────────────────────────────────────────────────────────────
//  ALL of the site's text lives here.
//  Replace every [bracketed] value with real details.
//  Leave a field as '' to hide it.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Dr. [Full Name]',
  shortName: 'Dr. [Name]',
  // Small italic line above the headline, e.g. 'General Practitioner'.
  role: '[Specialty]',
  location: '[City], Ethiopia',
  // Big hero headline. The accent part is shown in navy.
  headline: 'Caring for people,',
  headlineAccent: 'one patient at a time',
  // Short subtitle under the headline. Keep it to ~90 characters (2 lines).
  intro: 'Physician at [Hospital name], [City]. Focused on accessible, patient-centred care.',
  // Quote shown on the right of the hero (below the text on tablet/mobile).
  // Leave quote as '' to hide it.
  quote:
    '[A short line in his own words: why he practises medicine, or what he hopes every patient feels when they leave his clinic.]',
  quoteAuthor: 'Dr. [Full Name]',
  // Transparent-background PNG in /public, cropped so the coat touches the
  // bottom edge. Leave '' to show a placeholder.
  photo: '/doctor.png',
  photoWidth: 718,
  photoHeight: 1380,
  photoAlt:
    'Dr. [Full Name] smiling with arms crossed, wearing a white coat over navy scrubs with a stethoscope around his neck',
}

// Labels for the header, buttons and other small interface text.
export const ui = {
  nav: [
    { href: '#about', label: 'About' },
    { href: '#journey', label: 'Journey' },
    { href: '#now', label: 'Now' },
    { href: '#contact', label: 'Contact' },
  ],
  headerCta: 'Get in touch',
  heroCta: 'View my journey',
  heroCvCta: 'Download CV', // shown only when contact.cv is set
  heroBadgesLabel: 'Highlights',
  scrollLabel: 'Scroll down to the About section',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
}

export type HeroBadgeIcon = 'graduation' | 'hospital' | 'languages'
export type HeroBadge = { icon: HeroBadgeIcon; title: string; text: string }

// Small floating cards around the hero photo (shown on screens 1280px+). Up to 3.
// Order sets position: 1 = upper left, 2 = lower right, 3 = lower left.
export const heroBadges: HeroBadge[] = [
  { icon: 'graduation', title: '[MD]', text: '[University]' },
  { icon: 'hospital', title: 'Currently at', text: '[Hospital name]' },
  { icon: 'languages', title: '[3] languages', text: '[Afaan Oromo · Amharic · English]' },
]

export const about = {
  heading: 'Why I became a doctor',
  paragraphs: [
    '[Two or three warm sentences in his own voice: where he grew up, the moment he decided on medicine, and what keeps him going.]',
    '[One sentence about how he works with patients and colleagues.]',
  ],
  facts: [
    { label: 'Languages', value: '[Afaan Oromo, Amharic, English]' },
    { label: 'Licensed', value: '[Licensing body, year]' },
  ],
}

export type JourneyItem = {
  period: string
  title: string
  place: string
  note?: string
}

// Newest first.
export const journey: JourneyItem[] = [
  { period: '[Year] — [Year]', title: 'Residency in [Specialty]', place: '[Hospital / University]' },
  { period: '[Year] — [Year]', title: 'Internship', place: '[Hospital]' },
  { period: '[Year] — [Year]', title: 'Doctor of Medicine (MD)', place: '[Medical school, University]' },
  { period: '[Year]', title: 'Secondary school', place: '[School name, City]' },
]

export type NowItem = { label: string; title: string; text: string }

// The first card is highlighted.
export const now: NowItem[] = [
  { label: 'Current role', title: '[Position]', text: '[Hospital name], [City]' },
  { label: 'Working on', title: '[Focus area]', text: "[A research project, a specialty he's building, or exam prep]" },
  { label: 'Currently learning', title: '[Topic or course]', text: '[One line on why it matters to him]' },
]

export const contact = {
  heading: "Let's connect",
  text: 'For professional enquiries, collaborations or opportunities.',
  email: 'name@example.com',
  linkedin: '', // e.g. 'https://www.linkedin.com/in/username'
  telegram: '', // e.g. 'https://t.me/username'
  // Put the CV in /public as cv.pdf. Set to '' to hide the button.
  cv: '/cv.pdf',
}
