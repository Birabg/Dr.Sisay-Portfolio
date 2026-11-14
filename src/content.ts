// ─────────────────────────────────────────────────────────────
//  ALL of the site's text lives here.
//  Replace every [bracketed] value with real details.
//  Leave a field as '' to hide it.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Dr. Sisay Girma',
  shortName: 'Dr. Sisay',
  // Small italic line above the headline, e.g. 'General Practitioner'.
  role: 'M.D. · Assistant Professor of Surgery',
  location: '[City], Ethiopia',
  // Big hero headline. The accent part is shown in navy.
  headline: 'Caring for people,',
  headlineAccent: 'one patient at a time',
  // Short subtitle under the headline. Keep it to ~90 characters (2 lines).
  intro: 'Surgeon and educator at [Hospital name], [City]. Focused on safe, patient-centred surgical care.',
  // Quote shown on the right of the hero (below the text on tablet/mobile).
  // Leave quote as '' to hide it.
  quote:
    '[A short line in his own words: why he practises medicine, or what he hopes every patient feels when they leave his clinic.]',
  quoteAuthor: 'Dr. Sisay Girma',
  // Transparent-background PNG in /public, cropped so the coat touches the
  // bottom edge. Leave '' to show a placeholder.
  photo: '/doctor.png',
  photoWidth: 718,
  photoHeight: 1380,
  photoAlt:
    'Dr. Sisay Girma smiling with arms crossed, wearing a white coat over navy scrubs with a stethoscope around his neck',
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

export type HeroBadgeIcon = 'graduation' | 'hospital' | 'languages' | 'shieldCheck' | 'stethoscope'
export type HeroBadge = { icon: HeroBadgeIcon; title: string; text: string }

// Small floating cards around the hero photo (shown on screens 1280px+). Up to 3.
// Order sets position: 1 = upper left, 2 = lower right, 3 = lower left.
export const heroBadges: HeroBadge[] = [
  { icon: 'graduation', title: 'M.D.', text: 'Assistant Professor of Surgery' },
  { icon: 'shieldCheck', title: 'Associate Fellow', text: 'American College of Surgeons' },
  { icon: 'stethoscope', title: 'ATLS Instructor', text: 'FLS certified' },
]

// Numbered section eyebrows: "01 ── ABOUT · Why I became a doctor".
export const sections = {
  about: { number: '01', label: 'About' },
  journey: { number: '02', label: 'Journey' },
  now: { number: '03', label: 'Now' },
  contact: { number: '04', label: 'Contact' },
}

// Statement styles: 'normal' | 'bold' (semibold navy) |
// 'highlight' (semibold navy with a marker underline) | 'muted' (soft grey).
export type StatementSegment = { text: string; style: 'normal' | 'bold' | 'highlight' | 'muted' }

export const about = {
  heading: 'Why I became a doctor', // shown after the eyebrow label
  statement: [
    { text: "I'm ", style: 'normal' },
    { text: 'Dr. Sisay Girma', style: 'bold' },
    { text: ', a surgeon and Assistant Professor of Surgery in [City]. I chose medicine because ', style: 'normal' },
    { text: '[the moment he decided]', style: 'highlight' },
    { text: ' — and I still believe every patient deserves ', style: 'muted' },
    { text: '[what he believes]', style: 'bold' },
    { text: '.', style: 'normal' },
  ] as StatementSegment[],
  storyLabel: 'My story',
  paragraphs: [
    '[Two or three warm sentences in his own voice: where he grew up, the moment he decided on medicine, and what keeps him going.]',
    '[One sentence about how he works with patients and colleagues.]',
  ],
  languagesLabel: 'Languages',
  languagesValue: 'Speaks', // shown as "Speaks 3" (the number is counted from the list)
  languages: ['[Afaan Oromo]', '[Amharic]', '[English]'],
  credentialsLabel: 'Credentials',
  credentials: {
    title: 'Associate Fellow',
    org: 'American College of Surgeons',
    items: ['ATLS Instructor', 'FLS certified'], // shown as chips with a check mark
  },
}

export const journeyIntro = {
  heading: 'Where I',
  headingAccent: 'learned', // shown in semibold navy
  subtitle: 'From the classroom to the ward: the places that shaped how I practise.',
  nowLabel: 'Now', // badge on the current item
}

export type JourneyIcon = 'school' | 'graduation' | 'stethoscope' | 'hospital'

export type JourneyItem = {
  period: string // the first 4-digit year is shown as a large outlined number on desktop
  title: string
  place: string
  note?: string
  icon?: JourneyIcon
  current?: boolean // highlights the item as where he is now (use on the last item)
}

// Oldest first, ending with the current role.
export const journey: JourneyItem[] = [
  { period: '[Year]', title: 'Secondary school', place: '[School name, City]', icon: 'school' },
  { period: '[Year] — [Year]', title: 'Doctor of Medicine (MD)', place: '[Medical school, University]', icon: 'graduation' },
  { period: '[Year] — [Year]', title: 'Internship', place: '[Hospital]', icon: 'stethoscope' },
  { period: '[Year] — [Year]', title: 'Residency in Surgery', place: '[Hospital / University]', icon: 'stethoscope' },
  {
    period: '[Year] — Present',
    title: 'Assistant Professor of Surgery',
    place: '[University / Hospital]',
    note: 'Associate Fellow of the American College of Surgeons, ATLS instructor and FLS certified.',
    icon: 'hospital',
    current: true,
  },
]

export type NowIcon = 'flask' | 'book' | 'stethoscope' | 'graduation'
export type NowItem = { label: string; icon: NowIcon; title: string; text: string; tags?: string[] }

export const now = {
  heading: "What I'm doing",
  headingAccent: 'right now', // shown with a gradient
  updatedLabel: 'Updated',
  updated: '[Month Year]', // e.g. 'June 2026'. Leave '' to hide the pill.
  currentLabel: 'Current role',
  currentBadge: 'Current',
  // Featured card. `since`: its first 4-digit year is also shown as a large outlined number.
  current: {
    position: 'Assistant Professor of Surgery',
    place: 'at [Hospital name]', // second line of the title
    location: '[City], Ethiopia',
    since: '[Year]',
    text: '[One or two lines on what the role involves day to day.]',
  },
  sinceLabel: 'Since', // shown as "Since [Year]"
  items: [
    {
      label: 'Working on',
      icon: 'flask',
      title: '[Focus area]',
      text: "[A research project, a specialty he's building, or exam prep]",
      tags: ['[Topic]', '[Topic]'],
    },
    {
      label: 'Currently learning',
      icon: 'book',
      title: '[Topic or course]',
      text: '[One line on why it matters to him]',
      tags: ['[Course or book]'],
    },
  ] as NowItem[],
}

export const contact = {
  heading: "Let's",
  headingAccent: 'connect.', // shown in semibold
  text: 'For professional enquiries, collaborations or opportunities.',
  replyTime: 'I usually reply within [2 days].', // leave '' to hide
  email: 'name@example.com',
  linkedin: 'https://www.linkedin.com/in/sisay-girma-feyisa-6b539419a/',
  telegram: '', // e.g. 'https://t.me/username'
  // Put the CV in /public as cv.pdf. Set to '' to hide the button.
  cv: '/cv.pdf',
  status: 'Open to [opportunities]', // shown with a green dot on the profile card; '' hides it
  labels: {
    copy: 'Copy',
    copied: 'Copied',
    copiedAnnouncement: 'Email address copied to the clipboard',
    copyAria: 'Copy email address',
    linkedin: 'LinkedIn',
    telegram: 'Telegram',
    cv: 'Download CV',
    newTab: '(opens in a new tab)',
    basedIn: 'Based in',
    country: 'ET', // shown as "[City], ET"
    languages: 'Languages',
  },
}

export const footer = {
  backToTop: 'Back to top',
}
