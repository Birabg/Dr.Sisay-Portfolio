// ─────────────────────────────────────────────────────────────
//  ALL of the site's text lives here.
//  Anything still in [brackets] (or an example.com address) is a
//  placeholder: it is hidden on the live site and shown with a dashed
//  "placeholder" outline in dev (npm run dev). See PLACEHOLDERS.md.
//  Leave a field as '' to hide it.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Dr. Sisay Girma',
  shortName: 'Dr. Sisay',
  // Small italic line above the headline, e.g. 'General Practitioner'.
  role: 'General Surgeon',
  location: 'Arsi Negelle, Ethiopia',
  // Big hero headline. The accent part is shown in navy.
  headline: 'Caring for people,',
  headlineAccent: 'one patient at a time',
  // Short subtitle under the headline. Keep it to ~90 characters (2 lines).
  intro: 'General surgeon at NAGHMC, Arsi Negelle, with a strong interest in HPB and minimal access surgery.',
  // Career goal: the ONE source for this message. Shown in full in Now
  // ("Working on") and as the short status on the Contact card.
  goal: {
    title: 'Subspecialty training',
    text: 'Pursuing a fellowship in Hepato-Pancreato-Biliary (HPB) Surgery or Minimal Access Surgery (MAS).',
    short: 'Seeking HPB or MAS subspecialty training',
    tags: ['HPB Surgery', 'Minimal Access Surgery'],
  },
  // Quote shown on the right of the hero (below the text on tablet/mobile).
  // Leave quote as '' to hide it.
  quote:
    'With a dedication to surgical excellence and continuous professional development, I aim to contribute meaningfully to patient care and surgical innovation.',
  quoteAuthor: 'Dr. Sisay Girma',
  // Transparent-background PNG in /public, cropped so the coat touches the
  // bottom edge. Leave '' to show a placeholder.
  photo: '/doctor.png', // PNG fallback
  photoWebp: '/doctor.webp', // 718px wide
  photoWebpMedium: '/doctor-540.webp', // 540px wide (phones)
  photoWebpSmall: '/doctor-360.webp', // used for the small Contact avatar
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
    { href: '#experience', label: 'Experience' },
    { href: '#moments', label: 'Moments' },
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
  // Intro splash (first visit per session). The name and role on it come from profile.
  splashLabel: `Loading ${profile.name}'s portfolio`,
  splashSkip: 'Skip',
}

export type HeroBadgeIcon = 'graduation' | 'hospital' | 'languages' | 'shieldCheck' | 'stethoscope'
export type HeroBadge = { icon: HeroBadgeIcon; title: string; text: string }

// Small floating cards around the hero photo (shown on screens 1280px+). Up to 3.
// Order sets position: 1 = upper left, 2 = lower right, 3 = lower left.
export const heroBadges: HeroBadge[] = [
  { icon: 'hospital', title: 'Currently at', text: 'NAGHMC, Arsi Negelle' },
  { icon: 'shieldCheck', title: 'Associate Fellow', text: 'American College of Surgeons' },
  { icon: 'stethoscope', title: 'ATLS Instructor', text: 'ACLS · FLS certified' },
]

// Section eyebrows: "01 ── ABOUT · Who I am". Numbers are automatic (hidden sections leave no gap).
export const sections = {
  about: { label: 'About' },
  journey: { label: 'Journey' },
  experience: { label: 'Experience' },
  moments: { label: 'Proud moments' },
  now: { label: 'Now' },
  contact: { label: 'Contact' },
}

// Statement styles: 'normal' | 'bold' (semibold navy) |
// 'highlight' (semibold navy with a marker underline) | 'muted' (soft grey).
export type StatementSegment = { text: string; style: 'normal' | 'bold' | 'highlight' | 'muted' }

export const about = {
  heading: 'Who I am', // shown after the eyebrow label
  statement: [
    { text: "I'm ", style: 'normal' },
    { text: 'Dr. Sisay Girma', style: 'bold' },
    { text: ', a general surgeon trained at the University of Gondar and Arsi University, now ', style: 'normal' },
    { text: 'leading clinical care at NAGHMC', style: 'highlight' },
    { text: ', where every patient deserves ', style: 'muted' },
    { text: 'surgical excellence', style: 'bold' },
    { text: '.', style: 'normal' },
  ] as StatementSegment[],
  storyLabel: 'My story',
  paragraphs: [
    'I am a medical doctor and General Surgeon with a solid academic and clinical background. I earned my Doctor of Medicine (MD) degree from the University of Gondar and served as a lecturer at Madda Walabu University. I then pursued and successfully completed a residency in General Surgery at Arsi University.',
    'Today I serve as General Surgery Faculty and Chief Clinical Director at Negele Arsi General Hospital and Medical College (NAGHMC) in Arsi Negelle, where I operate, teach and lead clinical services.',
  ],
  languagesLabel: 'Languages',
  languagesValue: 'Speaks', // shown as "Speaks 3" (the number is counted from the list)
  languages: ['[Afaan Oromo]', '[Amharic]', '[English]'],
  credentialsLabel: 'Credentials',
  credentials: {
    title: 'Associate Fellow',
    org: 'American College of Surgeons',
    orgUrl: 'https://www.facs.org/', // optional link on the organisation name
    items: ['ATLS Instructor', 'ACLS certified', 'FLS certified'], // shown as chips with a check mark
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

// Education and training, oldest first. (Work history lives in `experience` below.)
// Mark an item `current: true` to highlight it as ongoing.
export const journey: JourneyItem[] = [
  { period: '2004 — [Year]', title: 'Secondary school', place: 'Shashamane preparatory school, Oromia, Ethiopia', icon: 'school' },
  { period: '2009 — 2016', title: 'Doctor of Medicine (MD)', place: 'University of Gondar', icon: 'graduation' },
  { period: '2015 — [Year]', title: 'Internship', place: '[Hospital]', icon: 'stethoscope' },
  {
    period: 'Oct 2019 — Dec 2023',
    title: 'General Surgery Residency',
    place: 'Arsi University, Asella Teaching and Referral Hospital',
    icon: 'hospital',
  },
]

// ── Experience (work history), newest first ─────────────────────────
// Dates are 'YYYY-MM'; end: null means the role is ongoing. Durations are
// computed at runtime. 'short' is used for the monogram tile.
export type ExperienceRole = { title: string; start: string; end: string | null; mode?: string }
export type ExperienceItem = {
  org: string
  short: string
  roles: ExperienceRole[] // newest first
  location: string
  type: string
  skills: string[]
  highlight?: boolean // professional honour, shown as the featured credential card
  url?: string // optional website, linked from the organisation name
}

export const experienceIntro = {
  heading: 'Where I',
  headingAccent: 'work', // shown in semibold navy
  subtitle: 'Surgeon, educator and clinical leader across Oromia.',
  stats: { years: 'years in practice', institutions: 'institutions', current: 'current roles' },
  presentLabel: 'Present',
  listLabel: 'Work history',
}

export const experience: ExperienceItem[] = [
  {
    org: 'American College of Surgeons', short: 'ACS', url: 'https://www.facs.org/',
    roles: [{ title: 'Associate Fellow', start: '2025-12', end: null }],
    location: '', type: 'Fellowship', skills: [],
    highlight: true, // professional honour, shown as a featured credential
  },
  {
    org: 'Negele Arsi General Hospital and Medical College (NAGHMC)', short: 'NAGHMC',
    roles: [{ title: 'General Surgery Faculty and Chief Clinical Director', start: '2024-04', end: null }],
    location: 'Arsi Negelle, Oromia Region, Ethiopia', type: 'Full-time · On-site',
    skills: ['General Surgery', 'Laparoscopic Surgery'],
  },
  {
    org: 'Madda Walabu University', short: 'MWU',
    roles: [
      { title: 'MD, Assistant Professor of Surgery', start: '2024-01', end: '2025-02', mode: 'Hybrid' },
      { title: 'Lecturer', start: '2017-09', end: '2020-08' },
    ],
    location: 'Goba, Oromia Region, Ethiopia', type: 'Full-time',
    skills: ['General Surgery', 'Higher Education Teaching'],
  },
  {
    org: 'Arsi University, Asella Teaching and Referral Hospital', short: 'AU',
    roles: [{ title: 'General Surgery Resident', start: '2019-10', end: '2023-12' }],
    location: 'Asella, Oromia Region, Ethiopia', type: 'Full-time', skills: [],
  },
]

// ── Proud moments (image carousel) ───────────────────────────────────
// src / srcSmall are WebP (853px / 480px wide) in /public/moments; fallback is the
// original JPEG. width/height are the original's pixel size (sets the frame shape:
// portrait photos get a 4:5 frame). A slide is hidden until its title is filled in.
export type Moment = {
  src: string
  srcSmall: string
  fallback: string
  width: number
  height: number
  alt: string // describes only what is visible
  title: string
  caption: string
  date: string
}

export const momentsIntro = {
  heading: "Moments I'm",
  headingAccent: 'proud of', // semibold navy
  subtitle: 'Milestones, people and days that stayed with me.',
  label: 'Proud moments', // carousel aria-label
  prev: 'Previous moment',
  next: 'Next moment',
  pause: 'Pause autoplay',
  play: 'Play autoplay',
  open: 'Open photo in full screen',
  close: 'Close',
  slide: 'Slide', // "Slide 2 of 3"
  of: 'of',
}

export const moments: Moment[] = [
  {
    src: '/moments/5971783740688547788.webp',
    srcSmall: '/moments/5971783740688547788-480.webp',
    fallback: '/5971783740688547788.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay Girma smiling in a black and red graduation gown, holding his graduation cap, against a pale lavender backdrop.',
    title: 'Completed General Surgery residency',
    caption: '',
    date: '', // e.g. 'June 2024'
  },
  {
    src: '/moments/5971783740688547790.webp',
    srcSmall: '/moments/5971783740688547790-480.webp',
    fallback: '/5971783740688547790.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay Girma seated in a black and red graduation gown and cap with a red tassel, smiling against a pale lavender backdrop.',
    title: 'Graduation day at Arsi University',
    caption: '',
    date: '', // e.g. 'June 2024'
  },
  {
    src: '/moments/5971783740688547795.webp',
    srcSmall: '/moments/5971783740688547795-480.webp',
    fallback: '/5971783740688547795.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay Girma in a graduation gown and cap, resting his chin on his hand and smiling against a white backdrop.',
    title: 'Becoming a General Surgeon',
    caption: '',
    date: '', // e.g. 'June 2024'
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
    position: 'General Surgery Faculty & Chief Clinical Director',
    place: 'Negele Arsi General Hospital and Medical College', // second line, after now.atLabel
    location: 'Arsi Negelle, Ethiopia',
    since: '2024',
    text: '[One or two lines on what the role involves day to day.]',
  },
  sinceLabel: 'Since', // shown as "Since [Year]"
  atLabel: 'at', // shown before current.place
  items: [
    { label: 'Working on', icon: 'flask', ...profile.goal }, // from profile.goal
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
  // Put the CV in /public as cv.pdf, then set cv: '/cv.pdf'. '' hides the buttons.
  cv: '',
  status: profile.goal.short, // shown with a green dot on the profile card; '' hides it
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
    experience: 'Experience', // shown as "9+ yrs", computed from `experience`
    years: 'yrs',
  },
}

export const footer = {
  backToTop: 'Back to top',
}
