// Cleans the graduation photos for the Moments section and writes their web versions.
// The photographers' watermarks sit on the plain studio backdrop (a smooth gradient), so each one
// is painted over by blending, column by column, the backdrop just above and just below it, with a
// little grain and a feathered edge so nothing shows.
// Originals: source-images/moments/*-original.jpg (never deployed). Output: public/moments/.
// Run: npm run moments
import { mkdirSync, readdirSync } from 'node:fs'
import sharp from 'sharp'

// The watermark on each photo, in full-size pixels (with a little margin)
const photos: { name: string; box: { left: number; top: number; width: number; height: number } }[] = [
  { name: 'holding-cap', box: { left: 20, top: 1055, width: 150, height: 100 } }, // "Alazar Studio", bottom left
  { name: 'seated', box: { left: 5, top: 25, width: 180, height: 105 } }, // "Alazar Studio", top left
  { name: 'chin-on-hand', box: { left: 130, top: 812, width: 90, height: 80 } }, // "NEBA STUDIO", left
]

const SRC = 'source-images/moments'
const OUT = 'public/moments'
const FEATHER = 12 // px of soft edge around each box
mkdirSync(OUT, { recursive: true })

// Deterministic grain, so re-running gives the same files
let seed = 42
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) - 0.5

for (const { name, box } of photos) {
  const { data, info } = await sharp(`${SRC}/dr-sisay-graduation-${name}-original.jpg`).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H, channels: C } = info
  const L = Math.max(0, box.left - FEATHER)
  const R = Math.min(W - 1, box.left + box.width + FEATHER)
  const T = Math.max(1, box.top - FEATHER)
  const B = Math.min(H - 2, box.top + box.height + FEATHER)
  const px = (x: number, y: number, c: number) => data[(y * W + x) * C + c]
  // Average a few rows outside the area, for a stable reference colour per column
  const ref = (x: number, y0: number, dir: number, c: number) => {
    let s = 0
    for (let k = 1; k <= 4; k++) s += px(x, Math.min(H - 1, Math.max(0, y0 + dir * k)), c)
    return s / 4
  }
  const out = Buffer.from(data)
  for (let y = T; y <= B; y++)
    for (let x = L; x <= R; x++) {
      const dx = Math.min(x - (box.left - FEATHER), box.left + box.width + FEATHER - x)
      const dy = Math.min(y - (box.top - FEATHER), box.top + box.height + FEATHER - y)
      const t = Math.min(1, Math.max(0, Math.min(dx, dy) / FEATHER))
      const a = t * t * (3 - 2 * t) // 0 at the outer edge, 1 over the watermark
      const v = (y - T) / (B - T)
      const grain = rand() * 3
      for (let c = 0; c < C; c++) {
        const fill = ref(x, T, -1, c) * (1 - v) + ref(x, B, 1, c) * v + grain
        const i = (y * W + x) * C + c
        out[i] = Math.min(255, Math.max(0, Math.round(data[i] * (1 - a) + fill * a)))
      }
    }
  const clean = sharp(out, { raw: { width: W, height: H, channels: C } })

  const base = `${OUT}/dr-sisay-graduation-${name}`
  await clean.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}.jpg`)
  await clean.clone().webp({ quality: 78 }).toFile(`${base}.webp`)
  for (const w of [480, 640]) await clean.clone().resize({ width: w }).webp({ quality: 76 }).toFile(`${base}-${w}.webp`)
  console.log(`✓ ${base}.{jpg,webp} + 480/640`)
}

// Work photos (theatre, team, portrait): no cleaning needed, just the web sizes.
// Originals: source-images/moments/gallery/<name>.webp. Output: public/moments/dr-sisay-<name>*.
const GALLERY = `${SRC}/gallery`
for (const file of readdirSync(GALLERY).filter((f) => /\.(webp|jpe?g|png)$/i.test(f))) {
  const name = file.replace(/\.[^.]+$/, '')
  const src = sharp(`${GALLERY}/${file}`).rotate()
  const base = `${OUT}/dr-sisay-${name}`
  await src.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}.jpg`)
  await src.clone().webp({ quality: 78 }).toFile(`${base}.webp`)
  for (const w of [480, 640]) await src.clone().resize({ width: w }).webp({ quality: 76 }).toFile(`${base}-${w}.webp`)
  console.log(`✓ ${base}.{jpg,webp} + 480/640`)
}

// Round avatar for the contact card: head and shoulders from the cleaned chin-on-hand photo
const AVATAR = 'public/dr-sisay-girma-feyisa-graduation-avatar'
const avatarSrc = sharp(`${OUT}/dr-sisay-graduation-chin-on-hand.jpg`).extract({ left: 235, top: 280, width: 480, height: 480 })
for (const size of [256, 512]) await avatarSrc.clone().resize(size).webp({ quality: 80 }).toFile(`${AVATAR}-${size}.webp`)
await avatarSrc.clone().resize(512).jpeg({ quality: 80, mozjpeg: true }).toFile(`${AVATAR}.jpg`)
console.log(`✓ ${AVATAR}-{256,512}.webp + .jpg`)
