// Points drift around; every few seconds they gather onto the edges of a
// slowly turning box, hold, and let go. Finding boxes in point clouds is the
// day job, so the one animation on the page is that.
//
// Plain 2D canvas, no library. Under reduced motion it draws one static
// scatter and stops. It also stops drawing while the hero is off screen.

const COUNT = 150

// Seconds each phase lasts.
const PHASE_LENGTH = { drift: 5.5, gather: 1.4, hold: 5.0, release: 1.4 }
type Phase = keyof typeof PHASE_LENGTH
const NEXT_PHASE: Record<Phase, Phase> = {
  drift: 'gather',
  gather: 'hold',
  hold: 'release',
  release: 'drift',
}

// Where a point is drifting, and how far along it is toward its spot on the
// box (0 = free, 1 = on the box). These get mutated every frame on purpose:
// it's an animation loop, and 150 fresh objects a frame would be waste.
interface Point {
  x: number
  y: number
  vx: number
  vy: number
  k: number
}

const CUBE_EDGES = [
  [
    [-1, -1, -1],
    [1, -1, -1],
  ],
  [
    [1, -1, -1],
    [1, 1, -1],
  ],
  [
    [1, 1, -1],
    [-1, 1, -1],
  ],
  [
    [-1, 1, -1],
    [-1, -1, -1],
  ],
  [
    [-1, -1, 1],
    [1, -1, 1],
  ],
  [
    [1, -1, 1],
    [1, 1, 1],
  ],
  [
    [1, 1, 1],
    [-1, 1, 1],
  ],
  [
    [-1, 1, 1],
    [-1, -1, 1],
  ],
  [
    [-1, -1, -1],
    [-1, -1, 1],
  ],
  [
    [1, -1, -1],
    [1, -1, 1],
  ],
  [
    [1, 1, -1],
    [1, 1, 1],
  ],
  [
    [-1, 1, -1],
    [-1, 1, 1],
  ],
]

// Spread the points evenly along the twelve edges of a unit cube.
function boxTargets(count: number): number[][] {
  const perEdge = Math.ceil(count / CUBE_EDGES.length)
  const targets = []
  for (let i = 0; i < count; i++) {
    const [from, to] = CUBE_EDGES[i % CUBE_EDGES.length]
    const t = (Math.floor(i / CUBE_EDGES.length) + 0.5) / perEdge
    targets.push([
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
    ])
  }
  return targets
}

function randomPoint(): Point {
  return {
    x: Math.random() * 1.4 - 0.2,
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0004,
    vy: (Math.random() - 0.5) * 0.0004,
    k: 0,
  }
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

function accentColour(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
}

export function startPointCloud(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  let width = 0
  let height = 0
  let colour = accentColour()
  const points = Array.from({ length: COUNT }, randomPoint)
  const targets = boxTargets(COUNT)

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const box = canvas.parentElement?.getBoundingClientRect()
    width = box?.width ?? canvas.clientWidth
    height = box?.height ?? canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  // The accent changes with the theme, and the theme changes by attribute.
  new MutationObserver(() => {
    colour = accentColour()
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  resize()

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    drawStatic()
    window.addEventListener('resize', () => {
      resize()
      drawStatic()
    })
    return
  }

  window.addEventListener('resize', resize)

  let phase: Phase = 'drift'
  let phaseTime = 0
  let rotationY = 0.5
  const rotationX = -0.35
  let running = false
  let last = performance.now()

  // Only animate while the hero is actually on screen.
  new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting
    if (visible && !running) {
      running = true
      last = performance.now()
      requestAnimationFrame(frame)
    }
    if (!visible) {
      running = false
    }
  }).observe(canvas)

  // Rotate the box, then a weak perspective projection into the right half of
  // the hero on wide screens, the middle on narrow ones.
  function project(p: number[]): [number, number, number] {
    const cy = Math.cos(rotationY)
    const sy = Math.sin(rotationY)
    const cx = Math.cos(rotationX)
    const sx = Math.sin(rotationX)
    const x = p[0] * cy + p[2] * sy
    let z = -p[0] * sy + p[2] * cy
    const y = p[1] * cx - z * sx
    z = p[1] * sx + z * cx
    const scale = 1.9 / (3.2 + z)
    const centreX = width * (width > 820 ? 0.74 : 0.5)
    const size = Math.min(width, height) * 0.34
    return [centreX + x * scale * size, height * 0.48 + y * scale * size, z]
  }

  // How far toward the box every point should be right now, 0..1.
  function pull(): number {
    if (phase === 'gather') {
      return easeInOut(Math.min(phaseTime / PHASE_LENGTH.gather, 1))
    }
    if (phase === 'hold') {
      return 1
    }
    if (phase === 'release') {
      return 1 - easeInOut(Math.min(phaseTime / PHASE_LENGTH.release, 1))
    }
    return 0
  }

  function frame(now: number) {
    if (!running || !ctx) {
      return
    }
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now

    phaseTime += dt
    if (phaseTime > PHASE_LENGTH[phase]) {
      phaseTime = 0
      phase = NEXT_PHASE[phase]
    }
    if (phase === 'gather' || phase === 'hold') {
      rotationY += dt * 0.25
    }

    const target = pull()
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = colour

    for (let i = 0; i < COUNT; i++) {
      const p = points[i]
      p.x += p.vx
      p.y += p.vy
      if (p.x < -0.25 || p.x > 1.45) p.vx *= -1
      if (p.y < -0.05 || p.y > 1.05) p.vy *= -1
      p.k += (target - p.k) * 0.08

      const [bx, by, bz] = project(targets[i])
      const freeX = p.x * width
      const freeY = p.y * height
      const x = freeX + (bx - freeX) * p.k
      const y = freeY + (by - freeY) * p.k
      const depth = 1 - (bz + 1) / 2.4
      const radius = 1.1 + p.k * depth * 1.6

      ctx.globalAlpha = 0.25 + p.k * (0.25 + depth * 0.4)
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    requestAnimationFrame(frame)
  }

  function drawStatic() {
    if (!ctx) {
      return
    }
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = colour
    ctx.globalAlpha = 0.3
    for (const p of points) {
      ctx.beginPath()
      ctx.arc(p.x * width, p.y * height, 1.3, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
