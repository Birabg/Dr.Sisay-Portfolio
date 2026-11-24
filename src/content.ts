// ─────────────────────────────────────────────────────────────
//  ALL of the site's text lives here (source of truth: Dr. Sisay's CV).
//  Anything still in [brackets] (or an example.com address) is a
//  placeholder: it is hidden on the live site and shown with a dashed
//  "placeholder" outline in dev (npm run dev). See PLACEHOLDERS.md.
//  Leave a field as '' to hide it.
//  Never add: phone numbers, date of birth, home address, references.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Dr. Sisay G. Feyisa',
  fullName: 'Sisay Girma Feyisa',
  postNominals: 'MD, A-FACS',
  shortName: 'Dr. Sisay',
  // Huge name at the very bottom of the page (split in two lines on phones, at the middle space).
  wordmark: 'Dr. Sisay G. Feyisa',
  // Shown in navy inside the hero h1, after his full name.
  role: 'General & Laparoscopic Surgeon',
  // Line under the hero headline.
  subtitle: 'Consultant surgeon at Negele Arsi General Hospital & Medical College · Assistant Professor of Surgery',
  // Shorter version shown on phones (below 480px)
  subtitleShort: 'Consultant surgeon at NAGHMC · Assistant Professor of Surgery',
  location: 'Negele Arsi, Ethiopia',
  // Small italic line above the hero h1.
  headline: 'Caring for people,',
  headlineAccent: 'one patient at a time',
  // Career goal: the ONE source for this message (used by the "What's next" chapter).
  goal: {
    title: 'Subspecialty fellowship',
    areas: 'Hepato-Pancreato-Biliary or Minimal Access Surgery',
    // Same, with abbreviations (used in the lede sentence).
    areasLong: 'Hepato-Pancreato-Biliary (HPB) or Minimal Access Surgery (MAS)',
    tags: ['HPB Surgery', 'Minimal Access Surgery'],
  },
  // Quote shown on the right of the hero (below the text on tablet/mobile).
  // Leave quote as '' to hide it.
  quote:
    'Safe surgery, lifelong learning, better care for every patient.',
  quoteAuthor: 'Dr. Sisay G. Feyisa',
  // Transparent-background PNG in /public, cropped so the coat touches the
  // bottom edge. Leave '' to show a placeholder.
  photo: '/dr-sisay-girma-feyisa-general-surgeon.png', // PNG fallback
  photoWebp: '/dr-sisay-girma-feyisa-general-surgeon.webp', // 718px wide
  photoWebpMedium: '/dr-sisay-girma-feyisa-general-surgeon-540.webp', // 540px wide (phones)
  photoWebpSmall: '/dr-sisay-girma-feyisa-general-surgeon-360.webp', // 360px wide
  // AVIF versions (smaller; offered first, WebP and PNG are the fallbacks)
  photoAvif: '/dr-sisay-girma-feyisa-general-surgeon.avif', // 718px wide
  photoAvifMedium: '/dr-sisay-girma-feyisa-general-surgeon-540.avif', // 540px wide
  photoAvifSmall: '/dr-sisay-girma-feyisa-general-surgeon-360.avif', // 360px wide
  photoWidth: 718,
  photoHeight: 1380,
  // Professional body he belongs to (used in the search-engine data).
  memberOf: { name: 'American College of Surgeons', url: 'https://www.facs.org/' },
  photoAlt: 'Dr. Sisay Girma Feyisa (Sisay G. Feyisa), general and laparoscopic surgeon',
  // Round photo in the contact card (a different photo from the hero; see npm run moments)
  avatar: {
    src: '/dr-sisay-girma-feyisa-graduation-avatar-512.webp',
    srcSmall: '/dr-sisay-girma-feyisa-graduation-avatar-256.webp',
    fallback: '/dr-sisay-girma-feyisa-graduation-avatar.jpg',
  },
}

/** "Dr. Sisay G. Feyisa, MD, A-FACS" */
export const nameWithPostNominals = `${profile.name}, ${profile.postNominals}`

// Search engines and link previews (<title>, meta description, Open Graph, JSON-LD).
// The site's address is SITE_URL in src/site.ts.
export const seo = {
  title: 'Dr. Sisay Girma Feyisa — General & Laparoscopic Surgeon', // ≤ 65 characters (short form is in the description)
  description: // 150–160 characters
    'Dr. Sisay Girma Feyisa (Sisay G. Feyisa), MD, A-FACS, is a general and laparoscopic surgeon at Negele Arsi General Hospital in Ethiopia and an ATLS Instructor.',
  siteName: `Dr. ${profile.fullName}, ${profile.postNominals}`,
  imageAlt: `Dr. ${profile.fullName}, ${profile.role}, ${profile.postNominals}, Negele Arsi, Ethiopia`,
  // Photo of him in the structured data (Google may show it next to his name): the studio portrait
  image: { src: '/about/dr-sisay-girma-feyisa-portrait.webp', width: 852, height: 1280, caption: 'Dr. Sisay Girma Feyisa (Sisay G. Feyisa), general and laparoscopic surgeon, in a white coat with a stethoscope' },
  themeColor: '#1B2A6B',
  backgroundColor: '#F7F9FD',
  // Person in the structured data
  // Ethiopian naming: given name, father's name, grandfather's name.
  givenName: 'Sisay',
  additionalName: 'Girma', // father's name
  familyName: 'Feyisa', // grandfather's name (og profile:last_name)
  // Every common form of his name, incl. Amharic (Ge'ez script) and Afaan Oromo (Qubee) spellings
  alternateNames: [
    'Dr. Sisay Girma Feyisa',
    'Dr. Sisay G. Feyisa',
    'Sisay G. Feyisa',
    'Dr. Sisay Girma',
    'Sisay Girma',
    'Sisay Feyisa',
    'ሲሳይ ግርማ ፈይሳ',
    'Sisaay Girmaa Fayyisaa',
  ],
  jobTitle: 'Consultant General & Laparoscopic Surgeon',
  alumniOf: ['University of Gondar', 'Arsi University'],
  country: 'ET',
  knowsAbout: ['General surgery', 'Laparoscopic surgery', 'Minimally invasive surgery', 'Trauma surgery', 'Surgical education'],
  // Other public profiles (e.g. ORCID, Google Scholar, ResearchGate). LinkedIn is added from contact.linkedin.
  sameAs: [] as string[],
  // false keeps the email out of the HTML (it is assembled in the browser to stop spam scrapers).
  // true adds it to the structured data, where search engines (and scrapers) can read it.
  emailInStructuredData: false,
}

// Labels for the header, buttons and other small interface text.
export const ui = {
  nav: [
    { href: '#about', label: 'About' },
    { href: '#journey', label: 'Journey' },
    { href: '#experience', label: 'Experience' },
    { href: '#practice', label: 'Practice' },
    { href: '#certifications', label: 'Certifications' },
    { href: '#impact', label: 'Impact' },
    { href: '#moments', label: 'Moments' },
    { href: '#whats-next', label: 'Contact' },
  ],
  // On mid-size screens (1024–1279px) only these show in the header; the rest go under "More".
  navPrimary: ['#about', '#experience', '#certifications', '#moments', '#whats-next'],
  navMore: 'More',
  headerCta: 'Get in touch',
  heroCta: 'View my journey',
  heroCvCta: 'Download CV', // shown only when public/cv.pdf exists
  heroBadgesLabel: 'Highlights',
  scrollLabel: 'Scroll down to the About section',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  menuShort: 'Menu', // visible text on the phone menu button
  menuCloseShort: 'Close',
  // Intro splash (first visit per session). The name and role on it come from profile.
  splashLabel: `Loading ${profile.name}'s portfolio`,
  splashSkip: 'Skip',
}

export type HeroBadgeIcon = 'graduation' | 'hospital' | 'languages' | 'shieldCheck' | 'stethoscope'
export type HeroBadge = { icon: HeroBadgeIcon; title: string; text: string }

// Small floating cards around the hero photo (shown on screens 1280px+). Up to 3.
// Order sets position: 1 = upper left, 2 = lower right, 3 = lower left.
export const heroBadges: HeroBadge[] = [
  { icon: 'graduation', title: 'MD', text: 'University of Gondar' },
  { icon: 'hospital', title: 'Currently at', text: 'NAGHMC, Negele Arsi' },
  { icon: 'shieldCheck', title: 'ATLS Instructor', text: 'American College of Surgeons' },
]

// Section eyebrows: "01 ── ABOUT · Who I am". Numbers are automatic (hidden sections leave no gap).
export const sections = {
  about: { label: 'About' },
  journey: { label: 'Journey' },
  experience: { label: 'Experience' },
  practice: { label: 'Practice' },
  certifications: { label: 'Certifications' },
  impact: { label: 'Impact' },
  moments: { label: 'Proud moments' },
  whatsNext: { label: "What's next" },
}

// Statement styles: 'normal' | 'bold' (semibold navy) |
// 'highlight' (semibold navy with a marker underline) | 'muted' (soft grey).
export type StatementSegment = { text: string; style: 'normal' | 'bold' | 'highlight' | 'muted' }

// CEFR levels from his CV. score = filled segments out of 6 (A1 A2 B1 B2 C1 C2; native = 6).
export type Language = { name: string; lang: string; code?: string; level: string; score: number } // lang: ISO 639-1

export const about = {
  heading: 'Who I am', // shown after the eyebrow label
  statement: [
    { text: "I'm ", style: 'normal' },
    { text: 'Dr. Sisay Girma Feyisa', style: 'bold' },
    { text: ', a ', style: 'normal' },
    { text: 'general and laparoscopic surgeon', style: 'highlight' },
    { text: ' and assistant professor of surgery in Ethiopia, ', style: 'normal' },
    { text: 'committed to ', style: 'muted' },
    { text: 'safe surgery, strong teams and the next generation of surgeons', style: 'bold' },
    { text: '.', style: 'normal' },
  ] as StatementSegment[],
  storyLabel: 'My story',
  // Small muted line at the end of the story: other ways his name is written
  alsoWrittenAs: [
    { text: 'Sisay G. Feyisa' },
    { text: 'ሲሳይ ግርማ ፈይሳ', lang: 'am' },
    { text: 'Sisaay Girmaa Fayyisaa', lang: 'om' },
  ] as { text: string; lang?: string }[],
  paragraphs: [
    "I'm a medical doctor and specialist in general and laparoscopic surgery. My work covers a wide range of emergency and elective procedures, including trauma, orthopaedic, paediatric and critical-care surgery, and laparoscopic (minimally invasive) surgery is a core part of my practice.",
    "Alongside clinical practice, I'm deeply committed to surgical education, leadership and mentorship: teaching medical students and residents in the operating room and the classroom, and always working toward the highest standard of patient care.",
  ],
  // Photo in the arch (a different portrait from the hero) and the chip over its corner.
  // A different photo from the hero's studio portrait (cleaned graduation photo, see npm run moments).
  photo: {
    src: '/moments/dr-sisay-graduation-holding-cap.webp',
    srcSmall: '/moments/dr-sisay-graduation-holding-cap-480.webp',
    srcMedium: '/moments/dr-sisay-graduation-holding-cap-640.webp',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay Girma Feyisa smiling in a black and red graduation gown, holding his graduation cap.',
  },
  place: 'Negele Arsi, Ethiopia',
  practisingSince: 'Practising since {year}', // {year} = earliest start date in Experience
  educationLink: 'See my journey', // accessible hint on the education cards (they link to #journey)
  languagesLabel: 'Languages',
  languagesValue: 'Speaks', // shown as "Speaks 4" (the number is counted from the list)
  languages: [
    { name: 'Afaan Oromo', lang: 'om', level: 'Native', score: 6 },
    { name: 'Amharic', lang: 'am', code: 'C2', level: 'Proficient', score: 6 },
    { name: 'English', lang: 'en', code: 'C1–C2', level: 'Advanced', score: 5 },
    { name: 'Kiswahili', lang: 'sw', code: 'A1–A2', level: 'Basic', score: 2 },
  ] as Language[],
  languagesNote: 'Levels on the CEFR scale (A1–C2)',
  certifiedIn: {
    label: 'Certified in',
    items: ['A-FACS', 'ATLS Instructor', 'FLS', 'GLAP', 'TEAM'],
    linkLabel: 'View all certifications',
    href: '#certifications',
  },
}

export const journeyIntro = {
  heading: 'Where I',
  headingAccent: 'learned', // shown in semibold navy
  subtitle: 'From the classroom to the ward: the places that shaped how I practise.',
  nowLabel: 'Now', // badge on the current item
}

export type JourneyIcon = 'school' | 'graduation' | 'stethoscope' | 'hospital' | 'award'

export type JourneyItem = {
  period: string // the first 4-digit year is shown as a large outlined number on desktop
  title: string
  place: string
  note?: string
  icon?: JourneyIcon
  current?: boolean // highlights the item as where he is now (use on the last item)
  // Degrees shown as cards in About: short name for the pill, and a one-line description.
  degree?: { short: string; text: string }
}

// Education and training, oldest first. (Work history lives in `roles` below.)
export const journey: JourneyItem[] = [
  { period: 'Jul 2010 — Jul 2016', title: 'Doctor of Medicine (MD)', place: 'University of Gondar, Gondar', icon: 'graduation', degree: { short: 'MD', text: 'Doctor of Medicine' } },
  {
    period: 'Nov 2019 — Jan 2024',
    title: 'MMed, Specialty Certificate in General Surgery',
    place: 'Arsi University, Asella Teaching and Referral Hospital',
    icon: 'stethoscope',
    degree: { short: 'MMed', text: 'Specialty in General Surgery' },
  },
  { period: 'Dec 2025 — Present', title: 'Associate Fellow (A-FACS)', place: 'American College of Surgeons', icon: 'award', current: true },
]

// ── Experience ───────────────────────────────────────────────────────
// One entry per role, newest first. Highlights: 4 per role, a 2–3 word title
// and one short line each (all from his CV). kind 'training' = specialty training.
export type HighlightIcon = 'shieldCheck' | 'hospital' | 'graduation' | 'users' | 'flask' | 'activity' | 'clipboard' | 'book' | 'heart'
export type RoleHighlight = { icon: HighlightIcon; title: string; text: string }
export type Role = {
  id: string
  title: string
  shortTitle: string // label on the timeline bar
  org: string
  orgShort: string // monogram + timeline bar
  location: string
  start: string // 'YYYY-MM'
  end: string | null // null = present
  kind: 'role' | 'training'
  skills: string[]
  highlights: RoleHighlight[]
}

export const experienceIntro = {
  heading: 'Where I',
  headingAccent: 'work', // shown in semibold navy
  subtitle: 'Surgeon, educator and clinical leader in Ethiopia.',
  stats: { years: 'years in practice', institutions: 'institutions', roles: 'roles' },
  // Fourth stat (a fixed number from the CV)
  extraStat: { value: 72, label: 'staff led as Dean' },
  timelineLabel: 'Career at a glance',
  timelineRange: '{start} – today', // {start} = first year on the axis
  legend: { selected: 'Selected', role: 'Role', training: 'Specialty training' },
  nowLabel: 'Now',
  presentLabel: 'Present',
  tabsLabel: 'Roles',
  skillsLabel: 'Skills',
  prev: 'Previous role',
  next: 'Next role',
}

export const roles: Role[] = [
  {
    id: 'naghmc-consultant',
    title: 'Consultant General & Laparoscopic Surgeon',
    shortTitle: 'Consultant Surgeon',
    org: 'Negele Arsi General Hospital and Medical College',
    orgShort: 'NAGHMC',
    location: 'Negele Arsi, Ethiopia',
    start: '2024-06',
    end: null,
    kind: 'role',
    skills: ['General Surgery', 'Laparoscopic Surgery', 'Trauma Surgery', 'Surgical Education'],
    highlights: [
      { icon: 'shieldCheck', title: 'Surgical oversight', text: 'Oversees all surgical activity in the hospital: quality, safety and efficient care.' },
      { icon: 'hospital', title: 'Senior management', text: 'Shapes standards of care and short- and long-term hospital strategy.' },
      { icon: 'graduation', title: 'Resident training', text: 'Trains residents in theatre and workshops; lectures and runs skills sessions.' },
      { icon: 'users', title: 'IRB & emergency team', text: 'Member of the Institutional Review Board and the emergency response team.' },
    ],
  },
  {
    id: 'mwu-assistant-professor',
    title: 'Assistant Professor of Surgery & General Surgeon',
    shortTitle: 'Assistant Professor',
    org: 'Madda Walabu University',
    orgShort: 'MWU',
    location: 'Goba, Ethiopia',
    start: '2024-02',
    end: '2025-02',
    kind: 'role',
    skills: ['General Surgery', 'Higher Education Teaching', 'Academic Leadership'],
    highlights: [
      { icon: 'graduation', title: 'Teaching & mentoring', text: 'Taught and mentored medical students and surgical residents in surgery.' },
      { icon: 'flask', title: 'International research', text: 'Hospital lead for the cholecystectomy study and MAGPIS case mapping.' },
      { icon: 'activity', title: 'Bale Zone supervision', text: 'Supervised surgical and medical services across Bale Zone institutions.' },
      { icon: 'clipboard', title: 'Examination Committee', text: 'Designed written exams, OSCEs and practical assessments for the college.' },
    ],
  },
  {
    id: 'au-resident',
    title: 'General Surgery Resident',
    shortTitle: 'Surgery Resident',
    org: 'Arsi University, Asella Teaching and Referral Hospital',
    orgShort: 'AU',
    location: 'Asella, Ethiopia',
    start: '2019-10',
    end: '2024-01',
    kind: 'training',
    skills: ['General Surgery', 'Trauma Surgery', 'Surgical Education'],
    highlights: [
      { icon: 'activity', title: 'Emergency & elective', text: 'Performed a wide range of emergency and elective surgical procedures.' },
      { icon: 'book', title: 'M&M sessions', text: 'Organised and led biweekly Morbidity & Mortality teaching sessions.' },
      { icon: 'shieldCheck', title: 'Mass-casualty response', text: 'First responder in mass-casualty events, coordinating triage and surgical care.' },
      { icon: 'graduation', title: 'Bedside teaching', text: 'Taught medical students at the bedside, in lectures and case discussions.' },
    ],
  },
  {
    id: 'mwu-gp-dean',
    title: 'General Practitioner, Lecturer & Dean of Medicine',
    shortTitle: 'GP, Lecturer & Dean',
    org: 'Madda Walabu University',
    orgShort: 'MWU',
    location: 'Goba, Ethiopia',
    start: '2017-09',
    end: '2019-10',
    kind: 'role',
    skills: ['Higher Education Teaching', 'Academic Leadership'],
    highlights: [
      { icon: 'hospital', title: 'Dean of Medicine', text: 'Led the School of Medicine: 72 staff across four departments.' },
      { icon: 'users', title: 'Head of Surgery', text: 'Headed the Department of Surgery, managing 22 staff.' },
      { icon: 'book', title: 'National curriculum', text: 'Contributed to the national NIMEI medical curriculum.' },
      { icon: 'heart', title: 'Rural safe surgery', text: "Delivered surgical care at rural hospitals under the FMoH's SaLTS initiative." },
    ],
  },
]

// ── Certifications ───────────────────────────────────────────────────
// short: monogram on the card. date: '' hides the date pill.
/** A straightened certificate photo (generated by `npm run certificates` into /public/certificates-web). */
export type CertificateImage = {
  thumb: string // ~900px wide WebP, used on the card
  full: string // full-resolution WebP, loaded only when the viewer opens
  width: number // of the full image
  height: number
  orientation: 'portrait' | 'landscape'
}

// ── Areas of practice ────────────────────────────────────────────────
// Numbered list after Experience. Order here = order on the page.
// The areas are also added to the search-engine data (knowsAbout).
export const practice = {
  heading: 'Areas of',
  headingAccent: 'practice', // shown in semibold navy
  subtitle: 'The operations and care I provide, from planned surgery to emergencies and trauma.',
  countLabel: 'areas of practice', // shown as "13 areas of practice"
  areas: [
    'Thyroid surgery',
    'Laparoscopic surgery',
    'Hepatobiliary & pancreatic surgery',
    'Colorectal surgery',
    'Urological surgery',
    'Hernia surgery',
    'Emergency surgery',
    'Trauma surgery',
    'Critical & acute care surgery',
    'Tonsillectomy',
    'Endoscopy & colonoscopy',
    'AV fistula surgery',
    'Perianal surgery',
  ],
  // Short list under the count, left column. Full credentials live in Certifications.
  trainingsLabel: 'Trainings',
  trainings: ['ATLS instructor', 'FLS trained'],
}

export type Certification = {
  acronym: string
  title: string
  issuer: string
  date?: string // 'Mon YYYY'; leave out when unknown (no date pill is shown)
  sublabel?: string // optional muted line under the issuer
  featured?: boolean // the navy A-FACS card
  image?: CertificateImage // only certificates issued to Dr. Sisay
  url?: string // official page about the programme (opens in a new tab)
}

export const certificationsIntro = {
  heading: 'Training &',
  headingAccent: 'certifications', // semibold navy
  subtitle: 'International credentials in trauma care, laparoscopic surgery and surgical leadership.',
  listLabel: 'Certifications',
  viewCertificate: 'View certificate', // hover pill on cards with a certificate image
  viewLabel: 'View {title} certificate', // accessible name of a card button
  altText: 'Certificate: {title}, {issuer}', // + ", {Month YYYY}" when there is a date
  summaryUnit: 'credentials',
  summarySince: 'certified since', // "certified since 2019" (earliest year in the list)
  viewAll: 'View all certificates',
  learnMore: 'About {acronym}', // link to the programme's official page (when url is set)
  viewer: {
    label: 'Certificate viewer',
    close: 'Close certificate viewer',
    prev: 'Previous certificate',
    next: 'Next certificate',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    of: 'of',
  },
}

// Organisation names that link to their website wherever they appear in an issuer line
// (cards, certificate viewer, JSON-LD). The name must match the text in `issuer` exactly.
export const organizationLinks: Record<string, string> = {
  SAGES: 'https://www.sages.org/',
  'MEDSURG France': 'https://medsurgsupport.org/',
  'Canadian Orthopaedic Association': 'https://coa-aco.org/',
  'eLearning Industry': 'https://elearningindustry.com/',
}

/** The organisations behind a credential: issuers are joined by ' · ' or ' with '. */
export const issuerNames = (issuer: string) => issuer.split(/ · | with /)

export const certifications: Certification[] = [
  { acronym: 'A-FACS', title: 'Associate Fellow', issuer: 'American College of Surgeons', date: 'Dec 2025', featured: true },
  {
    acronym: 'ATLS',
    title: 'ATLS Instructor',
    issuer: 'American College of Surgeons',
    date: 'Jul 2026',
    sublabel: 'Provider since Jul 2024',
    url: 'https://www.facs.org/quality-programs/trauma/education/advanced-trauma-life-support/',
    image: { thumb: '/certificates-web/atls-instructor-900.webp', full: '/certificates-web/atls-instructor.webp', width: 905, height: 1147, orientation: 'portrait' },
  },
  {
    acronym: 'FLS',
    title: 'Fundamentals of Laparoscopic Surgery',
    issuer: 'SAGES · American College of Surgeons',
    date: 'May 2025',
    image: { thumb: '/certificates-web/fls-900.webp', full: '/certificates-web/fls.webp', width: 906, height: 699, orientation: 'landscape' },
  },
  {
    acronym: 'GLAP',
    title: 'Global Laparoscopic Advancement Program',
    issuer: 'SAGES · Surgical Society of Ethiopia',
    sublabel: 'Black Lion Hospital, Addis Ababa',
    date: 'May 2025',
    image: { thumb: '/certificates-web/glap-900.webp', full: '/certificates-web/glap.webp', width: 1205, height: 904, orientation: 'landscape' },
  },
  { acronym: 'BoL', title: 'Basics of Laparoscopy', issuer: 'Minimal Invasive Africa with MEDSURG France', date: 'Apr 2024' },
  {
    acronym: 'TEAM',
    title: 'Trauma Evaluation and Management',
    issuer: 'Canadian Orthopaedic Association with Broken Earth Foundation',
    date: 'Apr 2019',
  },
  { acronym: 'HPM', title: 'Healthcare Project Management', issuer: 'ONESTEP Consult · eLearning Industry' },
]

// ── Leadership, research & service ───────────────────────────────────
// Every line below comes from his CV; keep it that way.
export type ImpactCategory = 'leadership' | 'research' | 'service'

export const impact = {
  heading: 'Leadership, research',
  headingAccent: '& service', // semibold navy, on its own line
  intro: 'Beyond the operating room: building departments, leading studies and bringing surgery to people who need it most.',
  legendLabel: 'Highlight a category', // accessible name of the legend buttons group
  categories: { leadership: 'Leadership', research: 'Research', service: 'Service' } as Record<ImpactCategory, string>,

  featured: {
    label: 'Leadership · Featured',
    title: 'Dean, School of Medicine',
    org: 'Madda Walabu University',
    period: '2017–2019',
    stat: { value: 72, label: 'staff led across 4 departments' },
    also: [
      { label: 'Also', value: 'Head, Dept. of Surgery · 22 staff' },
      { label: 'Now', value: 'Senior management, NAGHMC' },
      { label: 'National', value: 'NIMEI curriculum development' },
    ],
  },

  research: {
    label: 'Research',
    title: 'Hospital lead on two international studies',
    studies: [
      { title: 'Patterns of cholecystectomy', text: 'Global surgical study with international partners', role: 'Hospital lead' },
      { title: 'MAGPIS: Global Surgical Case Mapping', text: 'Ongoing global surgical case-mapping initiative', role: 'Hospital lead' },
    ],
    extras: ["Advisor to final-year medical students' theses", 'Represented the university at national conferences'],
  },

  service: [
    {
      kind: 'salts',
      label: 'Service',
      title: 'Safe surgery for rural communities',
      text: 'SaLTS · Federal Ministry of Health initiative, with OB/GYN and anaesthesia teams.',
      sites: ['Delomena General Hospital', 'Jara Primary Hospital'],
      routeLabel: 'Sites', // accessible name of the two-location list
    },
    {
      kind: 'idp',
      label: 'Service',
      title: 'Coordinator, Beraqa IDP camp',
      text: 'Supporting people displaced from the Somali Regional State.',
      year: 2018,
    },
  ] as (
    | { kind: 'salts'; label: string; title: string; text: string; sites: string[]; routeLabel: string }
    | { kind: 'idp'; label: string; title: string; text: string; year: number }
  )[],

  committees: {
    label: 'Boards & committees',
    title: 'Boards, committees & teams',
    items: [
      { label: 'Institutional Review Board', category: 'leadership' },
      { label: 'Academic Commission', category: 'leadership' },
      { label: 'Examination Committee', category: 'leadership' },
      { label: 'Medical Board', category: 'leadership' },
      { label: 'Emergency response team', category: 'service' },
      { label: 'Volunteer care in prisons & orphanages', category: 'service' },
    ] as { label: string; category: ImpactCategory }[],
  },
}

// ── Proud moments (static grid below 5 photos, carousel from 5) ───────────────────────────────────
// src / srcMedium / srcSmall are WebP (853 / 640 / 480px wide) in /public/moments; fallback is the
// original JPEG. width/height are the original's pixel size (sets the frame shape:
// portrait photos get a 4:5 frame). A slide is hidden until its title is filled in.
export type Moment = {
  src: string
  srcSmall: string
  srcMedium?: string
  fallback: string
  width: number
  height: number
  alt: string // describes only what is visible
  title: string
  caption: string
  date: string
  focus?: string // which part stays in view when the frame crops the photo (CSS object-position), e.g. '50% 30%'
}

// Work photos made by `npm run moments` from source-images/moments/gallery/<name>.webp
const workPhoto = (name: string, width: number, height: number) => ({
  src: `/moments/dr-sisay-${name}.webp`,
  srcSmall: `/moments/dr-sisay-${name}-480.webp`,
  srcMedium: `/moments/dr-sisay-${name}-640.webp`,
  fallback: `/moments/dr-sisay-${name}.jpg`,
  width,
  height,
})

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
    src: '/moments/dr-sisay-graduation-holding-cap.webp',
    srcSmall: '/moments/dr-sisay-graduation-holding-cap-480.webp',
    srcMedium: '/moments/dr-sisay-graduation-holding-cap-640.webp',
    fallback: '/moments/dr-sisay-graduation-holding-cap.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay G. Feyisa smiling in a black and red graduation gown, holding his graduation cap, against a pale lavender backdrop.',
    title: 'Completed General Surgery residency',
    caption: '',
    date: '', // e.g. 'June 2024'
    focus: '50% 12%',
  },
  {
    src: '/moments/dr-sisay-graduation-seated.webp',
    srcSmall: '/moments/dr-sisay-graduation-seated-480.webp',
    srcMedium: '/moments/dr-sisay-graduation-seated-640.webp',
    fallback: '/moments/dr-sisay-graduation-seated.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay G. Feyisa seated in a black and red graduation gown and cap with a red tassel, smiling against a pale lavender backdrop.',
    title: 'Graduation day at Arsi University',
    caption: '',
    date: '', // e.g. 'June 2024'
    focus: '50% 30%',
  },
  {
    src: '/moments/dr-sisay-graduation-chin-on-hand.webp',
    srcSmall: '/moments/dr-sisay-graduation-chin-on-hand-480.webp',
    srcMedium: '/moments/dr-sisay-graduation-chin-on-hand-640.webp',
    fallback: '/moments/dr-sisay-graduation-chin-on-hand.jpg',
    width: 853,
    height: 1280,
    alt: 'Dr. Sisay G. Feyisa in a graduation gown and cap, resting his chin on his hand and smiling against a white backdrop.',
    title: 'Becoming a General Surgeon',
    caption: '',
    date: '', // e.g. 'June 2024'
    focus: '50% 34%',
  },
  {
    ...workPhoto('white-coat-portrait', 853, 1280),
    alt: 'Dr. Sisay Girma in a white coat embroidered "Dr. Sisay Girma, General Surgeon", arms crossed, standing by a wooden door.',
    title: 'Consultant General Surgeon',
    caption: '',
    date: '',
    focus: '50% 22%',
  },
  {
    ...workPhoto('surgical-week-2025', 1280, 853),
    alt: 'Four doctors in white coats and scrubs smiling together, with "Celebrating 30 years of excellence in surgery" posters above them.',
    title: 'Learning from Dr. Gudeta Hinika',
    caption: 'Surgical Week celebrations.',
    date: 'May 2025',
  },
  {
    ...workPhoto('theatre-team', 1280, 853),
    alt: 'A surgeon in a blue and olive gown at the operating table, with the theatre team gathered around and a patient monitor behind.',
    title: 'With the theatre team',
    caption: '',
    date: '',
    focus: '50% 35%',
  },
  {
    ...workPhoto('operating-focus', 1280, 853),
    alt: 'A surgeon in cap, mask and gown bent over the operating table under a bright theatre light.',
    title: 'Focused on every detail',
    caption: '',
    date: '',
  },
  {
    ...workPhoto('operating-close', 1280, 853),
    alt: 'Two surgeons in masks and gloves operating together under focused light.',
    title: 'At work in the operating room',
    caption: '',
    date: '',
  },
  {
    ...workPhoto('operating-lights', 1280, 853),
    alt: 'A surgeon in a blue cap and mask operating, with an assistant passing instruments in the foreground.',
    title: 'Steady hands under the lights',
    caption: '',
    date: '',
  },
  {
    ...workPhoto('theatre-team-wide', 1280, 853),
    alt: 'A full surgical team in caps and masks around the operating table, in a bright theatre with a large window.',
    title: 'Surgery is a team effort',
    caption: '',
    date: '',
    focus: '50% 35%',
  },
  {
    ...workPhoto('theatre-window', 1280, 853),
    alt: 'Surgeons operating beneath a large theatre light, with trees visible through the window behind them.',
    title: 'Another day in theatre',
    caption: '',
    date: '',
    focus: '50% 40%',
  },
  {
    ...workPhoto('theatre-team-dark', 1280, 853),
    alt: 'A surgical team in gowns and masks gathered around the operating table, one wearing a surgical headlight.',
    title: 'Working side by side',
    caption: '',
    date: '',
    focus: '50% 30%',
  },
  {
    ...workPhoto('operating-headlight', 853, 1280),
    alt: 'Two surgeons operating under a large theatre light, one wearing a surgical headlight and loupes.',
    title: 'Learning from every case',
    caption: '',
    date: '',
    focus: '50% 42%',
  },
  {
    ...workPhoto('operating-together', 853, 1280),
    alt: 'Three surgeons in masks and gowns operating together at the table.',
    title: 'Operating together',
    caption: '',
    date: '',
    focus: '50% 38%',
  },
  {
    ...workPhoto('with-colleague', 1280, 853),
    alt: 'Two surgeons in scrubs standing together and smiling in a hospital room, one with his arm around the other.',
    title: 'Learning from Dr. Gudeta Hinnika',
    caption: '',
    date: '',
    focus: '50% 30%',
  },
]

// ── What's next: the closing chapter (now → next → contact) ──────────
// "Now" comes from the current role in `roles` (end: null); "Next" from profile.goal.
export const whatsNext = {
  heading: 'Building toward',
  headingAccent: 'HPB & minimal access surgery', // gradient, on its own line
  // {areas} = profile.goal.areasLong, {city} = the current role's city.
  lede: "I'm pursuing subspecialty fellowship training in {areas}, while continuing to lead surgical care at {city}.",
  nowTag: 'Now',
  nextTag: 'Next · Seeking',
  sinceLabel: 'Since', // "Since Jun 2024"
}

export const contact = {
  label: 'Contact', // small line above the heading: "Contact Dr. Sisay Girma Feyisa"
  heading: "Let's",
  headingAccent: 'connect.', // shown in semibold navy
  text: 'For fellowship opportunities, collaborations or professional enquiries.',
  openToLabel: 'Open to',
  openTo: ['Fellowship programs', 'Research collaborations', 'Professional enquiries'],
  // sisaygirm@gmail.com, stored in two parts and joined in the browser after the page
  // loads, so the full address never appears as one string for spam scrapers.
  email: { user: 'sisaygirm', domain: 'gmail.com' },
  linkedin: 'https://www.linkedin.com/in/sisay-girma-6b539419a',
  telegram: '', // e.g. 'https://t.me/username'
  // The Download CV buttons appear automatically once this file exists in /public.
  cv: '/cv.pdf',
  labels: {
    copy: 'Copy email',
    copied: 'Copied',
    copiedAnnouncement: 'Email address copied to the clipboard',
    copyAria: 'Copy email address',
    linkedin: 'LinkedIn',
    sendEmail: 'Send an email',
    telegram: 'Telegram',
    cv: 'Download CV',
    newTab: '(opens in a new tab)',
    basedIn: 'Based in',
    experience: 'Experience', // shown as "9+ years", computed from `roles`
    years: 'years',
    languages: 'Languages', // the first three of about.languages
  },
}

export const footer = {
  backToTop: 'Back to top',
}
