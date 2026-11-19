// Straightens the certificate photos in source-images/certificates (never deployed) and writes web versions to public/certificates-web.
// Run: npm run certificates   (originals are never modified)
//
// How it works, per photo:
//   1. a "paper" mask (each photo needs its own colour rule: blue card, white page, cream paper)
//   2. each paper edge is traced row-by-row / column-by-column and fitted with a straight line
//   3. the four line intersections are the paper corners
//   4. a perspective (homography) warp maps those corners to a flat rectangle
//   5. a 900px-wide thumb and a full version (never upscaled) are saved as WebP
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

type Pt = [number, number]
type Rule = (r: number, g: number, b: number) => boolean

type Job = {
  file: string
  slug: string
  isPaper: Rule
  /** Fraction trimmed from each edge after warping (removes background slivers). */
  inset?: number
  /** Known page rectangle [left, top, right, bottom]: skips detection (flat digital certificates). */
  crop?: [number, number, number, number]
}

const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b

const jobs: Job[] = [
  // Blue ATLS card on a white sheet
  { file: 'ATLS 2.jpeg', slug: 'atls-instructor', isPaper: (r, g, b) => b > 150 && b - r > 70, inset: 0.006 },
  // Screenshot of a digital certificate: already flat, so just cut the page out of the grey viewer
  // (page measured at x 20–926, y 21–720; its drop shadow starts at y 721).
  { file: 'FLS.jpeg', slug: 'fls', isPaper: () => true, crop: [20, 21, 926, 720] },
  // Cream certificate on a dark chair
  { file: 'GLAP.jpeg', slug: 'glap', isPaper: (r, g, b) => lum(r, g, b) > 150 && Math.max(r, g, b) - Math.min(r, g, b) < 70, inset: 0.008 },
]

const SRC = 'source-images/certificates'
const OUT = 'public/certificates-web'
const DEBUG = process.env.CERT_DEBUG // optional folder for corner-overlay previews
const THUMB_W = 900
const FULL_W = 2000

/** Least-squares line u = a·v + b, refitted after dropping the worst 25% (robust to curls and shadows). */
function fitLine(points: Pt[]): { a: number; b: number } {
  const fit = (ps: Pt[]) => {
    const n = ps.length
    let sv = 0, su = 0, svv = 0, svu = 0
    for (const [v, u] of ps) (sv += v), (su += u), (svv += v * v), (svu += v * u)
    const a = (n * svu - sv * su) / (n * svv - sv * sv || 1)
    return { a, b: (su - a * sv) / n }
  }
  let line = fit(points)
  for (let pass = 0; pass < 2; pass++) {
    const scored = points.map((p) => ({ p, e: Math.abs(p[1] - (line.a * p[0] + line.b)) })).sort((x, y) => x.e - y.e)
    line = fit(scored.slice(0, Math.max(10, Math.floor(scored.length * 0.75))).map((s) => s.p))
  }
  return line
}

/** First index along a scan line where `run` consecutive pixels are paper (ignores specks). */
function firstRun(len: number, at: (i: number) => boolean, run = 6, reverse = false): number {
  let count = 0
  for (let k = 0; k < len; k++) {
    const i = reverse ? len - 1 - k : k
    count = at(i) ? count + 1 : 0
    if (count >= run) return reverse ? i + run - 1 : i - run + 1
  }
  return -1
}

function detectCorners(mask: Uint8Array, w: number, h: number): Pt[] {
  const m = (x: number, y: number) => mask[y * w + x] === 1
  const left: Pt[] = [], right: Pt[] = [], top: Pt[] = [], bottom: Pt[] = []
  // Scan the middle 70% of rows/columns so corners (often curled or shadowed) don't skew the lines.
  for (let y = Math.floor(h * 0.15); y < h * 0.85; y += 2) {
    const l = firstRun(w, (x) => m(x, y))
    const r = firstRun(w, (x) => m(x, y), 6, true)
    if (l >= 0) left.push([y, l])
    if (r >= 0) right.push([y, r])
  }
  // Columns: stay left of 75% (a hand holding the paper bends its right side in some photos).
  for (let x = Math.floor(w * 0.15); x < w * 0.75; x += 2) {
    const t = firstRun(h, (y) => m(x, y))
    const b = firstRun(h, (y) => m(x, y), 6, true)
    if (t >= 0) top.push([x, t])
    if (b >= 0) bottom.push([x, b])
  }
  const L = fitLine(left), R = fitLine(right), T = fitLine(top), B = fitLine(bottom)
  // Intersect a vertical-ish line x = a·y + b with a horizontal-ish line y = c·x + d.
  const meet = (v: { a: number; b: number }, hz: { a: number; b: number }): Pt => {
    const y = (hz.a * v.b + hz.b) / (1 - hz.a * v.a)
    return [v.a * y + v.b, y]
  }
  return [meet(L, T), meet(R, T), meet(R, B), meet(L, B)] // TL, TR, BR, BL
}

/** Homography mapping the unit-free rectangle (0,0)-(W,H) onto the quad (dst→src for inverse warping). */
function homography(from: Pt[], to: Pt[]): number[] {
  const A: number[][] = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = from[i], [u, v] = to[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u])
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v])
  }
  // Gaussian elimination on the 8×9 augmented matrix
  for (let c = 0; c < 8; c++) {
    let p = c
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    ;[A[c], A[p]] = [A[p], A[c]]
    for (let r = 0; r < 8; r++) {
      if (r === c) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]
    }
  }
  return [...A.map((row, i) => row[8] / A[i][i]), 1]
}

async function processJob(job: Job) {
  const { data, info } = await sharp(`${SRC}/${job.file}`).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const mask = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) mask[i] = job.isPaper(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) ? 1 : 0

  const corners = job.crop
    ? ([[job.crop[0], job.crop[1]], [job.crop[2], job.crop[1]], [job.crop[2], job.crop[3]], [job.crop[0], job.crop[3]]] as Pt[])
    : detectCorners(mask, w, h).map(([x, y]): Pt => [Math.min(w - 1, Math.max(0, x)), Math.min(h - 1, Math.max(0, y))])
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
  const [tl, tr, br, bl] = corners
  const W = Math.round(Math.max(dist(tl, tr), dist(bl, br)))
  const H = Math.round(Math.max(dist(tl, bl), dist(tr, br)))
  const Hm = homography([[0, 0], [W, 0], [W, H], [0, H]], corners)

  // Inverse warp with bilinear sampling
  const out = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Hm[6] * x + Hm[7] * y + Hm[8]
      const sx = Math.min(w - 1.001, Math.max(0, (Hm[0] * x + Hm[1] * y + Hm[2]) / d))
      const sy = Math.min(h - 1.001, Math.max(0, (Hm[3] * x + Hm[4] * y + Hm[5]) / d))
      const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0
      for (let c = 0; c < 3; c++) {
        const p = (xx: number, yy: number) => data[(yy * w + xx) * 3 + c]
        const top = p(x0, y0) * (1 - fx) + p(x0 + 1, y0) * fx
        const bot = p(x0, y0 + 1) * (1 - fx) + p(x0 + 1, y0 + 1) * fx
        out[(y * W + x) * 3 + c] = Math.round(top * (1 - fy) + bot * fy)
      }
    }
  }

  const inset = job.inset ?? 0
  const ix = Math.round(W * inset), iy = Math.round(H * inset)
  const flat = sharp(out, { raw: { width: W, height: H, channels: 3 } }).extract({ left: ix, top: iy, width: W - 2 * ix, height: H - 2 * iy })
  const flatBuf = await flat.png().toBuffer()
  const meta = await sharp(flatBuf).metadata()
  const fullW = Math.min(FULL_W, meta.width!)
  const full = await sharp(flatBuf).resize({ width: fullW }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true })
  const thumb = await sharp(flatBuf).resize({ width: Math.min(THUMB_W, meta.width!) }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true })
  writeFileSync(`${OUT}/${job.slug}.webp`, full.data)
  writeFileSync(`${OUT}/${job.slug}-900.webp`, thumb.data)

  if (DEBUG) {
    const poly = corners.map((p) => p.join(',')).join(' ')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${poly}" fill="none" stroke="#ff2d55" stroke-width="4"/></svg>`
    await sharp(`${SRC}/${job.file}`).rotate().composite([{ input: Buffer.from(svg) }]).jpeg().toFile(`${DEBUG}/${job.slug}-corners.jpg`)
  }

  const round = (p: Pt) => p.map(Math.round).join(',')
  console.log(
    `${job.file.padEnd(12)} → ${job.slug}: corners ${corners.map(round).join(' ')} · full ${full.info.width}×${full.info.height} · thumb ${thumb.info.width}×${thumb.info.height}`,
  )
}

mkdirSync(OUT, { recursive: true })
for (const job of jobs) await processJob(job)
