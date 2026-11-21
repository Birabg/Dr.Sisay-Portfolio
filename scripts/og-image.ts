// Generates public/og-image.jpg (1200×630), the picture shown when the site is shared
// (LinkedIn, Telegram, WhatsApp, Facebook, X). Text comes from src/content.ts, in the site's fonts.
// Run: npm run og-image
import { readFileSync, writeFileSync } from 'node:fs'
import satori from 'satori'
import sharp from 'sharp'
import { certifications, profile } from '../src/content.ts'

const W = 1200
const H = 630
const font = (pkg: string, file: string) => readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`)

// The cutout (transparent PNG), sized for the card
const PHOTO_H = 600
const photo = await sharp('source-images/doctor-cutout-original.png').resize({ height: PHOTO_H }).png().toBuffer()
const { width: photoW = 0 } = await sharp(photo).metadata()

const city = profile.location.split(',')[0].trim()
const country = profile.location.split(',').at(-1)!.trim()

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } }
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
})

const pinIcon = h(
  'svg',
  { width: 26, height: 26 },
  [
    h('path', {}, undefined, { d: 'M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0', stroke: '#AFBBEA', 'stroke-width': 1.8, fill: 'none' }),
    h('circle', {}, undefined, { cx: 12, cy: 10, r: 3, stroke: '#AFBBEA', 'stroke-width': 1.8, fill: 'none' }),
  ],
  { viewBox: '0 0 24 24' },
)

const tree = h(
  'div',
  {
    width: W,
    height: H,
    display: 'flex',
    position: 'relative',
    backgroundColor: '#0F1A47',
    backgroundImage: 'radial-gradient(circle at 78% 30%, rgba(70,96,220,0.55), rgba(15,26,71,0) 60%)',
    fontFamily: 'Montserrat',
  },
  [
    // soft rings
    h('div', { position: 'absolute', left: 560, top: -120, width: 820, height: 820, borderRadius: 9999, border: '1px solid rgba(255,255,255,0.08)' }),
    // white circle + glow behind him
    h('div', {
      position: 'absolute',
      right: 70,
      top: 120,
      width: 470,
      height: 470,
      borderRadius: 9999,
      backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(214,222,255,0.75) 55%, rgba(214,222,255,0.15))',
      boxShadow: '0 0 90px rgba(214,222,255,0.35)',
    }),
    h('img', { position: 'absolute', right: 305 - photoW / 2, bottom: 0, width: photoW, height: PHOTO_H }, undefined, {
      src: `data:image/png;base64,${photo.toString('base64')}`,
      width: photoW,
      height: PHOTO_H,
    }),
    // text column
    h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 80, width: 680, height: H }, [
      h('div', { display: 'flex', alignItems: 'center', fontSize: 20, fontWeight: 500, letterSpacing: 3, color: '#AFBBEA' }, [
        h('div', { width: 48, height: 2, backgroundColor: '#AFBBEA', marginRight: 18 }),
        (certifications.find((c) => c.acronym === 'ATLS')?.title ?? profile.role).toUpperCase(),
      ]),
      h('div', { marginTop: 26, fontFamily: 'Urbanist', fontWeight: 600, fontSize: 74, lineHeight: 1.04, letterSpacing: -1.5, color: '#FFFFFF' }, `Dr. ${profile.fullName}`),
      // Role and post-nominals on their own lines (a long role would leave a dangling "·")
      h('div', { marginTop: 18, fontFamily: 'Urbanist', fontWeight: 300, fontSize: 40, lineHeight: 1.2, color: '#D6DEFF' }, profile.role),
      h('div', { marginTop: 4, fontFamily: 'Urbanist', fontWeight: 300, fontSize: 40, lineHeight: 1.2, color: '#D6DEFF' }, profile.postNominals),
      h(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          alignSelf: 'flex-start',
          marginTop: 40,
          padding: '14px 26px 14px 22px',
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.18)',
          backgroundColor: 'rgba(255,255,255,0.08)',
          fontSize: 24,
          fontWeight: 500,
          color: '#FFFFFF',
        },
        [pinIcon, h('div', { marginLeft: 12 }, `${city}, ${country}`)],
      ),
    ]),
  ],
)

const svg = await satori(tree as never, {
  width: W,
  height: H,
  fonts: [
    { name: 'Urbanist', data: font('urbanist', 'urbanist-latin-300-normal.woff'), weight: 300, style: 'normal' },
    { name: 'Urbanist', data: font('urbanist', 'urbanist-latin-600-normal.woff'), weight: 600, style: 'normal' },
    { name: 'Montserrat', data: font('montserrat', 'montserrat-latin-500-normal.woff'), weight: 500, style: 'normal' },
  ],
})

const jpg = await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer()
writeFileSync('public/og-image.jpg', jpg)
console.log(`✓ public/og-image.jpg (${W}×${H}, ${(jpg.length / 1024).toFixed(0)} KB)`)
if (jpg.length > 300 * 1024) throw new Error('og-image.jpg is over 300 KB')
