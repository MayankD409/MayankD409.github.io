// Renders the Memoji in brand/memoji.png into every copy of it: the favicons
// in public/, and the profile pictures for other sites in brand/, one of them
// a GIF of the fist bump the favicon gives when a page opens.
// Run it again whenever memoji.png changes: node scripts/favicons.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { BUMP_MS, FRAME_MS, ORIGIN, drawPose, poseAt } from '../src/lib/favicon-bump.ts'
import { token } from './tokens.mjs'

const SOURCE = 'brand/memoji.png'
const WHITE = token('bg')

// In a tab the Memoji fills the icon: its taller side takes 92% of the square.
const ICON_FILL = 0.92
// A profile picture gets cropped to a circle, so every visible pixel stays
// inside a circle 92% as wide as the picture.
const PROFILE_REACH = 0.46
// A GIF loop: the 1.28 s bump, then 1.92 s holding still before the next one.
const LOOP_MS = 3200
// The GIF's frames, one every FRAME_MS through the bump.
const FRAME_TIMES = Array.from({ length: Math.ceil(BUMP_MS / FRAME_MS) }, (_, i) => i * FRAME_MS)
// How much bigger the Memoji gets at the punch.
const PEAK_SCALE = Math.max(...FRAME_TIMES.map((ms) => poseAt(ms).scale))

const memoji = await readFile(SOURCE)
const { width: side, height } = await sharp(memoji).metadata()
if (side !== height) {
  throw new Error(`${SOURCE} has to be square, and it's ${side}×${height}`)
}
const visible = await visibleBounds(memoji)
const icon = await iconCrop(memoji, visible)
// The Memoji's square, sized so its farthest visible pixel lands on the circle.
const profileBox = (size) => Math.round((PROFILE_REACH * size * side) / visible.reach)

const files = {
  'public/favicon.png': await sharp(icon).resize(96, 96).png().toBuffer(),
  'public/favicon.ico': wrapPngAsIco(await sharp(icon).resize(32, 32).png().toBuffer(), 32),
  'public/apple-touch-icon.png': await onWhite(memoji, 180, 180),
  'brand/profile-512.png': await onWhite(memoji, 512, profileBox(512)),
  'brand/profile-400.png': await onWhite(memoji, 400, profileBox(400)),
  // Smaller to start with, so the punch stays inside the circle too.
  'brand/profile-bump.gif': await bumpGif(memoji, 400, Math.round(profileBox(400) / PEAK_SCALE)),
}

for (const [path, bytes] of Object.entries(files)) {
  await writeFile(path, bytes)
  console.log(`wrote ${path} (${Math.round(bytes.length / 1024)} KB)`)
}

// The box around every pixel you can see, and how far the farthest of them
// sits from the centre of the square.
async function visibleBounds(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const centre = info.width / 2
  let [left, top, right, bottom, reach] = [info.width, info.height, 0, 0, 0]
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] <= 8) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x + 1)
      bottom = Math.max(bottom, y + 1)
      reach = Math.max(reach, Math.hypot(x + 0.5 - centre, y + 0.5 - centre))
    }
  }
  if (reach === 0) {
    throw new Error(`${SOURCE} has no visible pixels`)
  }
  return { left, top, width: right - left, height: bottom - top, reach }
}

// A square around the Memoji, tight enough for a 16 px tab.
async function iconCrop(png, box) {
  const size = Math.round(Math.max(box.width, box.height) / ICON_FILL)
  const left = Math.round(box.left + box.width / 2 - size / 2)
  const top = Math.round(box.top + box.height / 2 - size / 2)
  if (left < 0 || top < 0 || left + size > side || top + size > side) {
    throw new Error(`${SOURCE} needs more room around the Memoji for the icon crop`)
  }
  return sharp(png).extract({ left, top, width: size, height: size }).png().toBuffer()
}

// The Memoji's square scaled to `box` and centred on the site's white.
async function onWhite(png, size, box) {
  const inner = await sharp(png).resize(box, box).toBuffer()
  const inset = Math.round((size - box) / 2)
  return sharp({ create: { width: size, height: size, channels: 4, background: WHITE } })
    .composite([{ input: inner, left: inset, top: inset }])
    .flatten({ background: WHITE })
    .png({ compressionLevel: 9 })
    .toBuffer()
}

// The bump as a looping GIF. The frames are drawn in a browser with the
// favicon's own drawPose, so the GIF moves the way the tab does.
async function bumpGif(png, size, box) {
  const poses = [...FRAME_TIMES.map(poseAt), poseAt(BUMP_MS)]
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: `window.drawPose = ${drawPose.toString()}` })
    const urls = await drawFrames(page, { png, poses, size, box })
    const frames = urls.map((url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'))
    const delay = [...FRAME_TIMES.map(() => FRAME_MS), LOOP_MS - BUMP_MS]
    // A pixel that barely changes between frames is carried over, not redrawn.
    // Past 2 the skin starts to look blotchy.
    return await sharp(frames, { join: { animated: true } })
      .gif({ delay, loop: 0, effort: 10, interFrameMaxError: 2 })
      .toBuffer()
  } finally {
    await browser.close()
  }
}

// Each pose drawn on the site's white, as a PNG data URL.
function drawFrames(page, { png, poses, size, box }) {
  return page.evaluate(
    async ({ src, poses, size, box, origin, white }) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      const inset = (size - box) / 2
      return poses.map((pose) => {
        ctx.fillStyle = white
        ctx.fillRect(0, 0, size, size)
        ctx.save()
        ctx.translate(inset, inset)
        window.drawPose(ctx, img, pose, box, origin)
        ctx.restore()
        return canvas.toDataURL('image/png')
      })
    },
    {
      src: `data:image/png;base64,${png.toString('base64')}`,
      poses,
      size,
      box,
      origin: ORIGIN,
      white: WHITE,
    },
  )
}

// An .ico can carry a PNG as-is; it just needs the 22-byte header in front.
function wrapPngAsIco(png, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(1, 4) // one image

  const entry = Buffer.alloc(16)
  entry.writeUInt8(size, 0) // width
  entry.writeUInt8(size, 1) // height
  entry.writeUInt8(0, 2) // no palette
  entry.writeUInt8(0, 3) // reserved
  entry.writeUInt16LE(1, 4) // colour planes
  entry.writeUInt16LE(32, 6) // bits per pixel
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(header.length + entry.length, 12) // where the PNG starts

  return Buffer.concat([header, entry, png])
}
