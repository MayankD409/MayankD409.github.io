// The light theme's colours, read from tokens.css, for the scripts that draw
// the site outside a browser tab: the share card and the favicons.
import { readFile } from 'node:fs/promises'

const tokens = await readFile('src/styles/tokens.css', 'utf8')
const light = tokens.slice(tokens.indexOf(':root'), tokens.indexOf('[data-theme'))

export function token(name) {
  const match = light.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  if (!match) {
    throw new Error(`tokens.css has no light --${name}`)
  }
  return match[1]
}
