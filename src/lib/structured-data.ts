// schema.org JSON-LD for the page, built only from src/content.ts (so it never drifts from the site).
// One @graph: WebSite → ProfilePage → Person (with Physician-style details).
// Validate with https://validator.schema.org and https://search.google.com/test/rich-results
import { about, certifications, contact, issuerNames, organizationLinks, practice, profile, roles, seo } from '../content.ts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 'Dec 2025' → '2025-12' (ISO 8601); undefined when unknown. */
export function isoMonth(date?: string): string | undefined {
  const m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(date ?? '')
  if (!m) return undefined
  const month = MONTHS.indexOf(m[1]) + 1
  return month ? `${m[2]}-${String(month).padStart(2, '0')}` : undefined
}

/** Full ISO 8601 datetime with time zone, e.g. 2026-11-20T08:15:30.000Z. */
export const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/

/** Any date or timestamp → '2026-11-20T08:15:30.000Z' (UTC). Throws on an invalid value, failing the build. */
export function isoDateTime(value: string | number | Date): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) throw new Error(`structured data: invalid date ${String(value)}`)
  return d.toISOString()
}

/** 'Dec 2025' → '2025-12-01T00:00:00.000Z' (start of that month, UTC); undefined when unknown. */
export function isoMonthStart(date?: string): string | undefined {
  const month = isoMonth(date)
  return month ? isoDateTime(`${month}-01T00:00:00Z`) : undefined
}

// buildTime: the build timestamp from vite.config.ts. The JSON-LD is written into the static HTML at
// build time and React never renders or touches it, so the value stays fixed for that deploy.
type Options = { siteUrl: string; buildTime: string | number | Date; email?: string }

export function structuredData({ siteUrl, buildTime, email }: Options) {
  const url = `${siteUrl}/`
  const ids = { site: `${url}#website`, page: `${url}#profilepage`, person: `${url}#person` }
  const city = profile.location.split(',')[0].trim()
  // No place given (profile.location empty): no address in the data either.
  const address = city ? { '@type': 'PostalAddress', addressLocality: city, addressCountry: seo.country } : undefined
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
      url: `${siteUrl}${seo.image.src}`,
      width: seo.image.width,
      height: seo.image.height,
      caption: seo.image.caption,
    },
    ...(mail && { email: `mailto:${mail}` }),
    ...(address && { address, homeLocation: { '@type': 'Place', name: profile.location, address } }),
    ...(work?.org && {
      worksFor: { '@type': 'Hospital', name: work.org, alternateName: work.orgShort, ...(address && { address }) },
    }),
    alumniOf: seo.alumniOf.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    memberOf: { '@type': 'Organization', name: profile.memberOf.name, url: profile.memberOf.url },
    medicalSpecialty: 'https://schema.org/Surgical',
    knowsAbout: [...new Set([...seo.knowsAbout, ...practice.areas])],
    knowsLanguage: about.languages.map((l) => l.lang),
    hasCredential: certifications.map((c) => {
      const issuers = issuerNames(c.issuer).map(org)
      const created = isoMonthStart(c.date)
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
        dateModified: isoDateTime(buildTime),
      },
      person,
    ],
  }
}
