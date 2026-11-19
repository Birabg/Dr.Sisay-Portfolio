import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isoMonth, structuredData } from './structured-data.ts'
import { certifications, contact, seo } from '../content.ts'

const data = structuredData({ siteUrl: 'https://example.org', buildDate: '2026-11-18' })
const byType = (t: string) => data['@graph'].find((n) => [n['@type']].flat().includes(t)) as Record<string, any>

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
  assert.equal(page.dateModified, '2026-11-18')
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
  assert.equal(p.jobTitle, 'Consultant General Surgeon')
  assert.match(p.image.url, /^https:\/\/example\.org\//)
  assert.equal(p.worksFor['@type'], 'Hospital')
  assert.equal(p.worksFor.address.addressCountry, 'ET')
  assert.deepEqual(p.knowsLanguage, ['om', 'am', 'en', 'sw'])
  assert.ok(p.sameAs.includes(contact.linkedin))
  assert.equal(p.hasCredential.length, certifications.length)
  for (const c of p.hasCredential) {
    assert.equal(c['@type'], 'EducationalOccupationalCredential')
    assert.equal(c.credentialCategory, 'certification')
    assert.ok(c.name && c.recognizedBy)
    if (c.dateCreated) assert.match(c.dateCreated, /^\d{4}-\d{2}$/)
  }
})

test('email stays out of the HTML unless switched on', () => {
  assert.equal(byType('Person').email, undefined)
  assert.doesNotMatch(JSON.stringify(data), new RegExp(`${contact.email.user}@`))
})

test('title and description carry both name forms', () => {
  assert.ok(seo.title.length <= 65, `title is ${seo.title.length} characters`)
  assert.ok(seo.description.length >= 150 && seo.description.length <= 160, `description is ${seo.description.length} characters`)
  for (const s of [seo.title, seo.description]) {
    assert.match(s, /Dr\. Sisay Girma Feyisa/)
    assert.match(s, /Sisay G\. Feyisa/)
  }
  assert.match(seo.description, /general surgeon/)
  assert.match(seo.description, /Negele Arsi/)
  assert.match(seo.description, /ATLS Instructor/)
})
