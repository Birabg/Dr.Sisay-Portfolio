// schema.org JSON-LD for the page, built only from src/content.ts (so it never drifts from the site).
// One @graph: WebSite → ProfilePage → Person (with Physician-style details).
// Validate with https://validator.schema.org and https://search.google.com/test/rich-results
import { about, certifications, contact, issuerNames, organizationLinks, profile, roles, seo } from '../content.ts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 'Dec 2025' → '2025-12' (ISO 8601); undefined when unknown. */
export function isoMonth(date?: string): string | undefined {
  const m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(date ?? '')
  if (!m) return undefined
  const month = MONTHS.indexOf(m[1]) + 1
  return month ? `${m[2]}-${String(month).padStart(2, '0')}` : undefined
}

type Options = { siteUrl: string; buildDate: string; email?: string }

export function structuredData({ siteUrl, buildDate, email }: Options) {
  const url = `${siteUrl}/`
  const ids = { site: `${url}#website`, page: `${url}#profilepage`, person: `${url}#person` }
  const city = profile.location.split(',')[0].trim()
  const address = {
    '@type': 'PostalAddress',
    addressLocality: city,
    addressRegion: seo.region,
    addressCountry: seo.country,
  }
  const work = roles.find((r) => r.end === null && r.kind === 'role')
  const org = (name: string) => ({
    '@type': 'Organization',
    name,
    ...(organizationLinks[name] && { url: organizationLinks[name] }),
  })
  const mail = seo.emailInStructuredData ? (email ?? `${contact.email.user}@${contact.email.domain}`) : undefined

  const person = {
    '@type': ['Person', 'Physician'],
    '@id': ids.person,
    name: profile.fullName,
    alternateName: seo.alternateNames,
    givenName: seo.givenName,
    additionalName: seo.additionalName,
    familyName: seo.familyName,
    honorificPrefix: 'Dr.',
    honorificSuffix: profile.postNominals,
    jobTitle: seo.jobTitle,
    description: seo.description,
    url,
    image: {
      '@type': 'ImageObject',
      url: `${siteUrl}${about.photo.src}`,
      width: about.photo.width,
      height: about.photo.height,
      caption: about.photo.alt,
    },
    ...(mail && { email: `mailto:${mail}` }),
    address,
    homeLocation: { '@type': 'Place', name: `${city}, ${seo.region}, Ethiopia`, address },
    ...(work && {
      worksFor: { '@type': 'Hospital', name: work.org, alternateName: work.orgShort, address },
    }),
    alumniOf: seo.alumniOf.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    memberOf: { '@type': 'Organization', name: profile.memberOf.name, url: profile.memberOf.url },
    medicalSpecialty: 'https://schema.org/Surgical',
    knowsAbout: seo.knowsAbout,
    knowsLanguage: about.languages.map((l) => l.lang),
    hasCredential: certifications.map((c) => {
      const issuers = issuerNames(c.issuer).map(org)
      const created = isoMonth(c.date)
      return {
        '@type': 'EducationalOccupationalCredential',
        name: c.title,
        ...(c.acronym !== c.title && { alternateName: c.acronym }),
        credentialCategory: 'certification',
        recognizedBy: issuers.length === 1 ? issuers[0] : issuers,
        ...(created && { dateCreated: created }),
        ...(c.url && { url: c.url }),
      }
    }),
    sameAs: [contact.linkedin, contact.telegram, ...seo.sameAs].filter(Boolean),
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': ids.site, url, name: seo.siteName, inLanguage: 'en' },
      {
        '@type': 'ProfilePage',
        '@id': ids.page,
        url,
        name: seo.title,
        description: seo.description,
        inLanguage: 'en',
        isPartOf: { '@id': ids.site },
        mainEntity: { '@id': ids.person },
        dateModified: buildDate,
      },
      person,
    ],
  }
}
