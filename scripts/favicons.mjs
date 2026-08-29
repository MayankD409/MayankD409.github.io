// Renders public/favicon.svg into the two raster files browsers still ask for.
// Run it again whenever the SVG changes: node scripts/favicons.mjs
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const svg = await readFile('public/favicon.svg')

const png32 = await sharp(svg).resize(32, 32).png().toBuffer()
const png180 = await sharp(svg).resize(180, 180).png().toBuffer()

await writeFile('public/favicon.ico', wrapPngAsIco(png32, 32))
await writeFile('public/apple-touch-icon.png', png180)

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
