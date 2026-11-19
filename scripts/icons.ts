// Generates the favicon set from public/favicon.svg: favicon.ico (32px), apple-touch-icon (180px),
// and the web-manifest icons (192, 512, 512 maskable). Run: npm run icons
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const svg = readFileSync('public/favicon.svg')
const NAVY = '#1B2A6B'
// The cross from favicon.svg, for full-bleed icons (iOS and Android add their own rounded mask)
const cross = (size: number, scale: number) => {
  const s = (size * scale) / 32 // the cross spans 32 of the svg's 64 units
  const o = (size - 32 * s) / 2 - 16 * s
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${NAVY}"/>` +
      `<path transform="translate(${o} ${o}) scale(${s})" d="M27 16h10v11h11v10H37v11H27V37H16V27h11z" fill="#fff"/></svg>`,
  )
}

const png = (input: Buffer, size: number) => sharp(input, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()

// favicon.ico: one 32×32 PNG wrapped in an ICO container
const ico32 = await png(svg, 32)
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(1, 4) // one image
header.writeUInt8(32, 6) // width
header.writeUInt8(32, 7) // height
header.writeUInt16LE(1, 10) // colour planes
header.writeUInt16LE(32, 12) // bits per pixel
header.writeUInt32LE(ico32.length, 14) // image size
header.writeUInt32LE(22, 18) // image offset
writeFileSync('public/favicon.ico', Buffer.concat([header, ico32]))

writeFileSync('public/apple-touch-icon.png', await png(cross(180, 0.5), 180))
writeFileSync('public/icon-192.png', await png(svg, 192))
writeFileSync('public/icon-512.png', await png(svg, 512))
writeFileSync('public/icon-512-maskable.png', await png(cross(512, 0.4), 512)) // cross inside the 80% safe zone
console.log('✓ favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, icon-512-maskable.png')
