// Visual verification + og-image capture using the system Edge browser.
// Usage: node scripts/verify.mjs [baseUrl] [outDir]
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:5173'
const out = process.argv[3] ?? 'shots'
mkdirSync(out, { recursive: true })

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png` })
  console.log('saved', `${out}/${name}.png`)
}

// Desktop pass: hero + each scroll beat
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto(base, { waitUntil: 'networkidle2' })
await sleep(3500)

const trackPx = await page.evaluate(() => document.body.scrollHeight - window.innerHeight)
console.log('scrollable px:', trackPx)

const beats = [
  ['01-hero', 0.0],
  ['02-arrive-boot', 0.19],
  ['03-boot-mid-descend', 0.26],
  ['04-boot-attached', 0.33],
  ['05-gazelle-attached', 0.59],
  ['06-airmax-mid-descend', 0.78],
  ['07-airmax-attached', 0.85],
  ['08-finale', 1.0],
]
for (const [name, p] of beats) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(trackPx * p))
  await sleep(1800) // let scrub smoothing settle
  await shot(page, name)
}

// Mobile pass
const mob = await browser.newPage()
await mob.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await mob.goto(base, { waitUntil: 'networkidle2' })
await sleep(3000)
const trackM = await mob.evaluate(() => document.body.scrollHeight - window.innerHeight)
for (const [name, p] of [
  ['m1-hero', 0],
  ['m2-boot', 0.33],
  ['m3-finale', 1.0],
]) {
  await mob.evaluate((y) => window.scrollTo(0, y), Math.round(trackM * p))
  await sleep(1800)
  await shot(mob, name)
}

// OG image 1200x630
const ogp = await browser.newPage()
await ogp.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
await ogp.goto(`${base}/?view=og`, { waitUntil: 'networkidle2' })
await sleep(3500)
await ogp.screenshot({ path: 'public/og-image.png' })
console.log('saved public/og-image.png')

await browser.close()
console.log('done')
