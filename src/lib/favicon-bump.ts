// The favicon is the Memoji, and when a page opens it gives you a fist bump:
// it pulls back, punches toward you and settles, in about a second. No browser
// animates a favicon by itself, so playFaviconBump draws the frames on a canvas,
// swaps them into the icon links, and then puts the real files back. Nothing
// moves for anyone who asks for less motion.
//
// scripts/favicons.mjs draws the GIF in brand/ with the same poseAt and
// drawPose, so the GIF keeps the tab's timing and motion.

export interface Pose {
  scale: number
  /** degrees, clockwise */
  rotate: number
}

/** A point on the icon, as fractions of its width and height. */
export interface Point {
  x: number
  y: number
}

/** How long the bump lasts, in milliseconds. */
export const BUMP_MS = 1280

/** A new frame every 40 ms, 25 a second: smooth in a tab and cheap to draw. */
export const FRAME_MS = 40

/** The point the Memoji turns and grows around: under the chin, beside the fist. */
export const ORIGIN: Point = { x: 0.44, y: 0.76 }

const REST: Pose = { scale: 1, rotate: 0 }

// Each key is [share of BUMP_MS, pose]: pull back, punch out, settle.
const KEYS: ReadonlyArray<readonly [number, Pose]> = [
  [0, REST],
  [0.2, { scale: 0.95, rotate: -2 }],
  [0.4, { scale: 1.1, rotate: 2 }],
  [0.65, { scale: 0.98, rotate: 0 }],
  [0.8, { scale: 1.01, rotate: 0 }],
  [1, REST],
]

// cubic-bezier(.3, .7, .3, 1): quick out of each key, soft into the next.
const CURVE = { x1: 0.3, y1: 0.7, x2: 0.3, y2: 1 }

function bezier(t: number, p1: number, p2: number): number {
  const u = 1 - t
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t
}

/** The easing between two keys, the same curve as CSS cubic-bezier(.3, .7, .3, 1). */
export function ease(x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  // The curve's x only ever grows, so halving the interval finds the t for x.
  let lo = 0
  let hi = 1
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2
    if (bezier(mid, CURVE.x1, CURVE.x2) < x) lo = mid
    else hi = mid
  }
  return bezier((lo + hi) / 2, CURVE.y1, CURVE.y2)
}

function mix(from: Pose, to: Pose, k: number): Pose {
  return {
    scale: from.scale + (to.scale - from.scale) * k,
    rotate: from.rotate + (to.rotate - from.rotate) * k,
  }
}

export function poseAt(ms: number): Pose {
  const share = ms / BUMP_MS
  if (!(share > 0) || share >= 1) return { ...REST }
  const next = KEYS.findIndex(([at]) => at >= share)
  const [at, pose] = KEYS[next]
  if (at === share) return { ...pose }
  const [startAt, start] = KEYS[next - 1]
  return mix(start, pose, ease((share - startAt) / (at - startAt)))
}

/**
 * Draws `img` filling a `size` square, scaled and turned about `origin`.
 * The caller clears or fills the square first. scripts/favicons.mjs sends this
 * function to a browser as source text, so it can't call anything else here.
 */
export function drawPose(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  pose: Pose,
  size: number,
  origin: Point,
): void {
  const ox = origin.x * size
  const oy = origin.y * size
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(ox, oy)
  ctx.rotate((pose.rotate * Math.PI) / 180)
  ctx.scale(pose.scale, pose.scale)
  ctx.translate(-ox, -oy)
  ctx.drawImage(img, 0, 0, size, size)
  ctx.restore()
}

const SOURCE = '/favicon.png'
const ICON_SIZE = 64

export function playFaviconBump(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')]
  const ctx = document.createElement('canvas').getContext('2d')
  if (links.length === 0 || !ctx) return
  ctx.canvas.width = ICON_SIZE
  ctx.canvas.height = ICON_SIZE

  const img = new Image()
  img.addEventListener(
    'load',
    () => {
      drawPose(ctx, img, REST, ICON_SIZE, ORIGIN)
      if (canReadCanvas(ctx)) animate(links, ctx, img)
    },
    { once: true },
  )
  img.src = SOURCE
}

// Browsers that block fingerprinting hand back a blank canvas instead of the
// drawing, which would leave a blank icon in the tab for the whole bump. So
// the bump only runs when a drawn frame reads back as drawn: a clear corner
// and a solid face in the middle.
function canReadCanvas(ctx: CanvasRenderingContext2D): boolean {
  const { data } = ctx.getImageData(0, 0, ICON_SIZE, ICON_SIZE)
  const alphaAt = (x: number, y: number): number => data[(y * ICON_SIZE + x) * 4 + 3]
  return alphaAt(0, 0) === 0 && alphaAt(ICON_SIZE / 2, ICON_SIZE / 2) === 255
}

function animate(
  links: HTMLLinkElement[],
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
): void {
  const files = links.map((link) => link.getAttribute('href') ?? '')
  let start: number | undefined
  let shown = -1
  let done = false

  // requestAnimationFrame stops in a hidden tab, and so does a page going into
  // the back/forward cache. Either would freeze a mid-punch frame in the tab
  // strip, so both end the bump on the real icon. A page opened in the
  // background hasn't started yet, so it still bumps when you first look at it.
  const finish = (): void => {
    if (done) return
    done = true
    links.forEach((link, i) => link.setAttribute('href', files[i]))
    document.removeEventListener('visibilitychange', finishIfHidden)
    removeEventListener('pagehide', finish)
  }
  const finishIfHidden = (): void => {
    if (document.hidden) finish()
  }
  document.addEventListener('visibilitychange', finishIfHidden)
  addEventListener('pagehide', finish)

  const step = (now: number): void => {
    if (done) return
    start ??= now
    const ms = now - start
    if (ms >= BUMP_MS) {
      finish()
      return
    }
    const frame = Math.floor(ms / FRAME_MS)
    if (frame !== shown) {
      shown = frame
      ctx.clearRect(0, 0, ICON_SIZE, ICON_SIZE)
      drawPose(ctx, img, poseAt(ms), ICON_SIZE, ORIGIN)
      const url = ctx.canvas.toDataURL('image/png')
      links.forEach((link) => link.setAttribute('href', url))
    }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
