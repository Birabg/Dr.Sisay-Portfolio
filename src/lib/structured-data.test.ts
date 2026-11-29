import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ISO_DATETIME, isoDateTime, isoMonth, isoMonthStart, structuredData } from './structured-data.ts'
import { certifications, contact, seo } from '../content.ts'

const data = structuredData({ siteUrl: 'https://example.org', buildTime: '2026-11-20T08:15:30.000Z' })
const byTypeIn = (d: ReturnType<typeof structuredData>, t: string) =>
  d['@graph'].find((n) => [n['@type']].flat().includes(t)) as Record<string, any>
const byType = (t: string) => byTypeIn(data, t)

test('every date in the JSON-LD is a full ISO 8601 datetime with time zone', () => {
  // Search Console: "Invalid datetime value for dateModified" on date-only values
  for (const buildTime of ['2026-11-20T08:15:30.000Z', Date.UTC(2026, 10, 20, 8, 15, 30), new Date('2026-11-20T11:15:30+03:00')]) {
    const page = byTypeIn(structuredData({ siteUrl: 'https://example.org', buildTime }), 'ProfilePage')
    assert.match(page.dateModified, ISO_DATETIME)
    assert.equal(page.dateModified, '2026-11-20T08:15:30.000Z')
  }
  // dateModified, dateCreated, datePublished… anywhere in the graph
  const dates = [...JSON.stringify(data).matchAll(/"(date[A-Z]\w*)":"([^"]*)"/g)]
  assert.ok(dates.some(([, key]) => key === 'dateModified'))
  for (const [, key, value] of dates) assert.match(value, ISO_DATETIME, key)
  // The pattern itself rejects date-only, zone-less and locale-formatted values
  assert.doesNotMatch('2026-11-20', ISO_DATETIME)
  assert.doesNotMatch('2026-11-20T08:15:30', ISO_DATETIME)
  assert.doesNotMatch('11/20/2026, 8:15:30 AM', ISO_DATETIME)
  assert.equal(isoMonthStart('Dec 2025'), '2025-12-01T00:00:00.000Z')
  assert.equal(isoMonthStart(''), undefined)
  assert.throws(() => isoDateTime('not a date'))
})

test('isoMonth', () => {
  assert.equal(isoMonth('Dec 2025'), '2025-12')
  assert.equal(isoMonth('May 2025'), '2025-05')
  assert.equal(isoMonth(''), undefined)
  assert.equal(isoMonth(undefined), undefined)
})

test('one @graph with WebSite, ProfilePage and Person', () => {
  assert.equal(data['@context'], 'https://schema.org')
  const website = byType('WebSite')
  const page = byType('ProfilePage')
  const person = byType('Person')
  assert.ok(website && page && person)
  assert.equal(page.mainEntity['@id'], person['@id'])
  assert.equal(page.isPartOf['@id'], website['@id'])
  assert.equal(page.dateModified, '2026-11-20T08:15:30.000Z')
  assert.equal(website.url, 'https://example.org/')
})

test('Person details', () => {
  const p = byType('Person')
  assert.equal(p.name, 'Sisay Girma Feyisa')
  assert.deepEqual(p.alternateName, [
    'Dr. Sisay Girma Feyisa',
    'Dr. Sisay G. Feyisa',
    'Sisay G. Feyisa',
    'Dr. Sisay Girma',
    'Sisay Girma',
    'Sisay Feyisa',
    'ሲሳይ ግርማ ፈይሳ',
    'Sisaay Girmaa Fayyisaa',
  ])
  assert.equal(p.givenName, 'Sisay')
  assert.equal(p.additionalName, 'Girma')
  assert.equal(p.familyName, 'Feyisa')
  assert.equal(p.honorificPrefix, 'Dr.')
  assert.equal(p.honorificSuffix, 'MD, A-FACS')
  assert.equal(p.jobTitle, 'Consultant General & Laparoscopic Surgeon')
  assert.match(p.image.url, /^https:\/\/example\.org\//)
  // No hospital name or place in content.ts: neither appears in the data.
  assert.equal(p.worksFor, undefined)
  assert.equal(p.address, undefined)
  assert.doesNotMatch(JSON.stringify(data), /Ethiop|Negele|Oromia/i)
  assert.deepEqual(p.knowsLanguage, ['om', 'am', 'en', 'sw'])
  assert.ok(p.sameAs.includes(contact.linkedin))
  assert.equal(p.hasCredential.length, certifications.length)
  for (const c of p.hasCredential) {
    assert.equal(c['@type'], 'EducationalOccupationalCredential')
    assert.equal(c.credentialCategory, 'certification')
    assert.ok(c.name && c.recognizedBy)
    if (c.dateCreated) assert.match(c.dateCreated, ISO_DATETIME)
  }
})

test('email stays out of the HTML unless switched on', () => {
  assert.equal(byType('Person').email, undefined)
  assert.doesNotMatch(JSON.stringify(data), new RegExp(`${contact.email.user}@`))
})

test('title and description: full name, short form and both specialties', () => {
  assert.ok(seo.title.length <= 65, `title is ${seo.title.length} characters`)
  assert.ok(seo.description.length >= 150 && seo.description.length <= 160, `description is ${seo.description.length} characters`)
  for (const s of [seo.title, seo.description]) {
    assert.match(s, /Dr\. Sisay Girma Feyisa/)
    assert.match(s, /laparoscopic surgeon/i)
  }
  assert.match(seo.title, /General & Laparoscopic Surgeon/)
  assert.match(seo.description, /Sisay G\. Feyisa/)
  assert.match(seo.description, /general and laparoscopic surgeon/)
  assert.match(seo.description, /ATLS Instructor/)
})
