// Calculates the break of C7 once and saves it to src/gl/scenes/break/recording.json: pnpm break
// It tries many slightly different shots and keeps the one with the clearest picture: every ball moves, none falls into
// a pocket, and in the end they lie spread over the table.
import fs from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { BALL, rack, TABLE } from '../src/gl/scenes/lounge/plan'
import { seeded } from '../src/gl/scenes/mark-geometry'

const FILE = 'src/gl/scenes/break/recording.json'
const LIMIT_KB = 150
const TRIES = Number(process.argv[2] ?? 30_000)

/** A hair more than the drawn ball, so rounding the numbers can never make two of them touch. */
const RADIUS = BALL * 1.0005
const GRAVITY = 9.81
const SLIDING = 0.2
/** More than on a real cloth. Otherwise the trails would become a tangle. */
const ROLLING = 0.03
const BALL_BOUNCE = 0.95
/** How much two balls in the rack push each other sideways, as a share of the hit. */
const UNEVEN = 0.85
/** Free space in the rack, as a share of the radius: about a millimetre, too small to be seen. */
const GAP = 0.04
const CUSHION_BOUNCE = 0.65
/** Closer than this counts as touching: two thousandths of a millimetre. */
const TOUCH = 2e-6
const EDGE = { x: TABLE.playLength / 2 - 0.045 - RADIUS, z: TABLE.playWidth / 2 - 0.045 - RADIUS }

type Ball = {
  /** Start of the current curve. */
  from: number
  x: number
  z: number
  vx: number
  vz: number
  ax: number
  az: number
  /** Speed at which the ball would roll with its present spin, and how it changes while the ball slides. */
  rx: number
  rz: number
  bx: number
  bz: number
  until: number
}
type Saved = number[]

const round = (value: number, digits: number) => Number(value.toFixed(digits))

/** Decides how the ball moves on from its present speed and spin: sliding, rolling or lying still. */
function settle(ball: Ball) {
  const [ux, uz] = [ball.vx - ball.rx, ball.vz - ball.rz]
  const slip = Math.hypot(ux, uz)
  const speed = Math.hypot(ball.vx, ball.vz)
  ball.ax = ball.az = ball.bx = ball.bz = 0
  if (slip > 1e-3) {
    const push = SLIDING * GRAVITY
    ball.ax = (-ux / slip) * push
    ball.az = (-uz / slip) * push
    ball.bx = (ux / slip) * push * 2.5
    ball.bz = (uz / slip) * push * 2.5
    ball.until = ball.from + slip / (3.5 * push)
  } else if (speed > 1e-3) {
    ball.rx = ball.vx
    ball.rz = ball.vz
    ball.ax = (-ball.vx / speed) * ROLLING * GRAVITY
    ball.az = (-ball.vz / speed) * ROLLING * GRAVITY
    ball.bx = ball.ax
    ball.bz = ball.az
    ball.until = ball.from + speed / (ROLLING * GRAVITY)
  } else {
    ball.vx = ball.vz = ball.rx = ball.rz = 0
    ball.until = Infinity
  }
}
/** Moves the start of the curve to this time. */
function moveTo(ball: Ball, time: number) {
  const t = time - ball.from
  ball.x += ball.vx * t + (ball.ax * t * t) / 2
  ball.z += ball.vz * t + (ball.az * t * t) / 2
  ball.vx += ball.ax * t
  ball.vz += ball.az * t
  ball.rx += ball.bx * t
  ball.rz += ball.bz * t
  ball.from = time
}

/** A ball that comes to a gap between two cushions would fall into a pocket. */
const inPocket = (x: number, z: number) =>
  (Math.abs(z) > EDGE.z - 0.004 && (Math.abs(x) < 0.082 || Math.abs(x) > EDGE.x - 0.075)) ||
  (Math.abs(x) > EDGE.x - 0.004 && Math.abs(z) > EDGE.z - 0.075)

type Shot = { speed: number; angle: number; follow: number; seed: number }
function play({ speed, angle, follow, seed }: Shot) {
  const random = seeded(seed)
  const loose = () => (random() - 0.5) * BALL * GAP
  const HEAD = 0.5
  const balls: Ball[] = rack()
    .sort((a, b) => a.number - b.number)
    .map(({ x, z, number }) => ({
      from: 0,
      x: number ? HEAD + (x - HEAD) * (1 + GAP * 0.72) + loose() : x,
      z: number ? z * (1 + GAP * 0.72) + loose() : z,
      vx: number ? 0 : Math.cos(angle) * speed,
      vz: number ? 0 : Math.sin(angle) * speed,
      rx: number ? 0 : Math.cos(angle) * speed * follow,
      rz: number ? 0 : Math.sin(angle) * speed * follow,
      ax: 0,
      az: 0,
      bx: 0,
      bz: 0,
      until: Infinity,
    }))
  const pieces: Saved[][] = balls.map(() => [])
  const save = (i: number) => {
    const { from, x, z, vx, vz, ax, az } = balls[i]!
    const own = pieces[i]!
    if (own.at(-1)?.[0] === from) own.pop()
    own.push([from, x, z, vx, vz, ax, az])
  }
  balls.forEach((ball, i) => {
    settle(ball)
    save(i)
  })
  const count = balls.length
  // Place and speed of every ball right now. Balls that lie still keep theirs.
  const [px, pz, sx, sz] = [0, 1, 2, 3].map(() => new Float64Array(count)) as [
    Float64Array,
    Float64Array,
    Float64Array,
    Float64Array,
  ]
  const look = (i: number, time: number) => {
    const ball = balls[i]!
    const t = time - ball.from
    px[i] = ball.x + ball.vx * t + (ball.ax * t * t) / 2
    pz[i] = ball.z + ball.vz * t + (ball.az * t * t) / 2
    sx[i] = ball.vx + ball.ax * t
    sz[i] = ball.vz + ball.az * t
  }
  balls.forEach((_, i) => look(i, 0))
  let time = 0
  let hit: number | undefined
  for (let guard = 0; guard < 300_000; guard++) {
    let step = 0.02
    let moving = 0
    let changed = false
    const change = (i: number) => {
      settle(balls[i]!)
      save(i)
      look(i, time)
      changed = true
    }
    // Whatever touches right now is dealt with first.
    for (let i = 0; i < count && !changed; i++) {
      const ball = balls[i]!
      if (ball.until === Infinity) continue
      moving++
      step = Math.min(step, ball.until - time)
      if (inPocket(px[i]!, pz[i]!)) return null
      for (const alongX of [true, false]) {
        const place = alongX ? px[i]! : pz[i]!
        const toward = (alongX ? sx[i]! : sz[i]!) * Math.sign(place)
        if (toward <= 0) continue
        const room = (alongX ? EDGE.x : EDGE.z) - Math.abs(place)
        if (room < TOUCH && toward > 1e-6) {
          moveTo(ball, time)
          ball.vx *= alongX ? -CUSHION_BOUNCE : 0.94
          ball.vz *= alongX ? 0.94 : -CUSHION_BOUNCE
          ball.rx = ball.vx * 0.7
          ball.rz = ball.vz * 0.7
          change(i)
          break
        }
        step = Math.min(step, Math.max(TOUCH, room) / (toward + 0.02))
      }
      for (let k = 0; k < count && !changed; k++) {
        // Two moving balls are looked at once, from the lower number.
        if (k === i || (k < i && balls[k]!.until < Infinity)) continue
        const dx = px[k]! - px[i]!
        const dz = pz[k]! - pz[i]!
        const wx = sx[i]! - sx[k]!
        const wz = sz[i]! - sz[k]!
        const between = Math.sqrt(wx * wx + wz * wz) + 0.02
        const far = 2 * RADIUS + step * between
        const square = dx * dx + dz * dz
        if (square > far * far) continue
        const distance = Math.sqrt(square)
        const gap = distance - 2 * RADIUS
        const toward = (wx * dx + wz * dz) / distance
        if (gap < TOUCH && toward > 1e-6) {
          const other = balls[k]!
          moveTo(ball, time)
          moveTo(other, time)
          // Inside the rack the balls push each other a little sideways. Without it the two outer rows would hand all
          // the force to the balls at the corners, and the others would stay where they are.
          const side = time < (hit ??= time) + 0.05 ? (random() - 0.5) * 2 * UNEVEN : 0
          const kick = (toward * (1 + BALL_BOUNCE)) / 2 / distance
          const [kx, kz] = [kick * (dx - side * dz), kick * (dz + side * dx)]
          ball.vx -= kx
          ball.vz -= kz
          other.vx += kx
          other.vz += kz
          change(i)
          change(k)
        } else step = Math.min(step, Math.max(TOUCH, gap) / between)
      }
    }
    if (changed) continue
    if (!moving) return { pieces, ends: time, balls }
    time += step
    for (let i = 0; i < count; i++) {
      const ball = balls[i]!
      if (ball.until === Infinity) continue
      if (ball.until > time + 1e-9) {
        look(i, time)
        continue
      }
      const wasRolling = ball.bx === ball.ax && ball.bz === ball.az
      moveTo(ball, time)
      // Rolling ends in lying still. Sliding ends as soon as speed and spin fit together.
      if (wasRolling) ball.vx = ball.vz = 0
      ball.rx = ball.vx
      ball.rz = ball.vz
      change(i)
    }
  }
  return null
}

/** Higher is better: clear trails of similar length that end far from each other. */
function rate({ pieces, balls }: NonNullable<ReturnType<typeof play>>) {
  const ways = pieces.map((own) =>
    own.slice(1).reduce((sum, [, x, z], i) => sum + Math.hypot(x! - own[i]![1]!, z! - own[i]![2]!), 0),
  )
  const numbered = ways.slice(1)
  if (Math.min(...numbered) < 0.3 || Math.max(...ways) > 5.5) return -Infinity
  let nearest = Infinity
  let spread = 0
  balls.forEach((a, i) => {
    let own = Infinity
    balls.forEach((b, k) => {
      if (i !== k) own = Math.min(own, Math.hypot(a.x - b.x, a.z - b.z))
    })
    nearest = Math.min(nearest, own)
    spread += own / balls.length
  })
  if (nearest < BALL * 2.9) return -Infinity
  const total = numbered.reduce((sum, way) => sum + way, 0)
  const left = balls.filter(({ x }) => x < 0).length
  return spread * 6 + nearest * 5 - Math.abs(total - 21) * 0.05 - Math.abs(left - 8) * 0.12
}

/** Shot number i, always the same one. */
function shotOf(i: number): Shot {
  const random = seeded((i + 1) * 7919)
  // Neighbouring numbers start alike.
  random()
  random()
  const start = rack()[0]!
  const aim = (random() - 0.5) * BALL * 1.6
  return {
    speed: 6 + random() * 5,
    angle: Math.atan2(aim - start.z, 0.5 - start.x),
    follow: random() * 0.5,
    seed: (i + 1) * 104729,
  }
}
let best = { score: -Infinity, number: -1 }
for (let i = 0; i < TRIES; i++) {
  const result = play(shotOf(i))
  const score = result ? rate(result) : -Infinity
  if (score > best.score) best = { score, number: i }
}
if (best.number < 0) throw new Error('No usable break found. Try more shots: pnpm break 100000')
console.log(`Shot ${best.number} of ${TRIES}, ${best.score.toFixed(2)} points`, shotOf(best.number))
const { pieces, ends } = play(shotOf(best.number))!
const digits = [6, 6, 6, 5, 5, 5, 5]
const text = JSON.stringify({
  ends: round(ends, 4),
  balls: pieces.map((own) => own.map((piece) => piece.map((value, i) => round(value, digits[i]!)))),
})
await fs.writeFile(FILE, `${text}\n`)
const kb = text.length / 1024
console.log(
  `${kb > LIMIT_KB ? 'FAIL' : 'PASS'}  ${FILE}  ${kb.toFixed(1)} KB of ${LIMIT_KB} KB, ${(gzipSync(text).length / 1024).toFixed(1)} KB compressed`,
)
process.exitCode = kb > LIMIT_KB ? 1 : 0
