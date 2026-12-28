import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Path,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { ActiveQuality } from '../../quality'
import { BALL, TABLE } from '../lounge/plan'
import { seeded } from '../mark-geometry'
import { Stock } from '../stock'
import { CUSHION, POCKETS } from './recording'
import { trails } from './trails'

const { height: H, length: L, width: W, playLength: PL, playWidth: PW } = TABLE
/** Surfaces of the table, see TONES in shaders/break.ts. */
const WOOD = 0
const CLOTH = 1
const HOLE = 2
const METAL = 3
const INLAY = 4
const MAPLE = 5
const TIP = 6
/** Straight parts of a round pocket edge. */
const CORNERS = 14

function paint<T extends BufferGeometry>(geometry: T, tone: number): BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  flat.deleteAttribute('uv')
  flat.setAttribute(
    'tone',
    new BufferAttribute(new Float32Array(flat.getAttribute('position').count).fill(tone), 1),
  )
  return flat
}
const join = (parts: BufferGeometry[]) => {
  const result = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return result
}
/** Shapes are drawn on the floor plan: x along the table, y across it. */
const lay = (shape: Shape, depth: number, y: number, bevel: number) =>
  new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    bevelOffset: -bevel,
    curveSegments: 6,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, y + bevel, 0)

/** Play field with a round bulge at every pocket: the hole in the wooden frame. */
function opening() {
  const [a, b] = [PL / 2, PW / 2]
  const path = new Path()
  const points: Array<[number, number]> = []
  // Around the table against the clock, starting after the pocket at the bottom left.
  const order = [1, 2, 3, 4, 5, 0]
  for (const i of order) {
    const { x, z, r } = POCKETS[i]!
    const middle = x === 0
    const [cut, side] = [Math.sqrt(r * r - (b - Math.abs(z)) ** 2), Math.sqrt(r * r - (a - Math.abs(x)) ** 2)]
    // Where the circle leaves the straight edges, before and after the pocket.
    const bottom = z < 0
    const ends: Array<[number, number]> = middle
      ? [
          [bottom ? -cut : cut, bottom ? -b : b],
          [bottom ? cut : -cut, bottom ? -b : b],
        ]
      : [
          [x - Math.sign(x) * cut, Math.sign(z) * b],
          [Math.sign(x) * a, z - Math.sign(z) * side],
        ]
    // Going around, a corner is entered along x at the bottom right and the top left, and along z at the others.
    if (!middle && x > 0 !== z < 0) ends.reverse()
    const [from, to] = ends.map(([px, pz]) => Math.atan2(pz - z, px - x)) as [number, number]
    const turn = (((to - from) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    for (let k = 0; k <= CORNERS; k++) {
      const angle = from + (turn * k) / CORNERS
      points.push([x + Math.cos(angle) * r, z + Math.sin(angle) * r])
    }
  }
  points.forEach(([x, z], i) => (i ? path.lineTo(x, z) : path.moveTo(x, z)))
  path.closePath()
  return path
}

function frame() {
  const [x, y, r] = [L / 2, W / 2, 0.075]
  const shape = new Shape()
  shape
    .moveTo(-x + r, -y)
    .lineTo(x - r, -y)
    .absarc(x - r, -y + r, r, -Math.PI / 2, 0)
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2)
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
  shape.holes.push(opening())
  return shape
}

/** Six cushions with slanted ends beside the pockets. */
function cushions() {
  const [a, b] = [PL / 2, PW / 2]
  const corner = 0.0605
  const long = (side: number, end: number) => {
    const shape = new Shape()
    const from = [end * 0.054, end * 0.072]
    const to = [end * (1.262 - corner), end * (1.262 - corner - 0.042)]
    shape.moveTo(from[0]!, side * b).lineTo(to[0]!, side * b)
    return shape
      .lineTo(to[1]!, side * CUSHION.z)
      .lineTo(from[1]!, side * CUSHION.z)
      .closePath() as Shape
  }
  const short = (side: number) => {
    const shape = new Shape()
    const [out, nose] = [0.627 - corner, 0.627 - corner - 0.042]
    shape.moveTo(side * a, -out).lineTo(side * a, out)
    return shape
      .lineTo(side * CUSHION.x, nose)
      .lineTo(side * CUSHION.x, -nose)
      .closePath() as Shape
  }
  return [long(-1, -1), long(-1, 1), long(1, -1), long(1, 1), short(-1), short(1)]
}

/** Frame, body and cushions. */
function woodGeometry() {
  return join([
    paint(lay(frame(), 0.056, H, 0.006), WOOD),
    paint(new BoxGeometry(L - 0.07, 0.19, W - 0.07).translate(0, H - 0.0965, 0), WOOD),
    ...cushions().map((shape) => paint(lay(shape, 0.038, H, 0.005), CLOTH)),
  ])
}
/** Legs, pockets and the marks on the frame. */
function detailGeometry() {
  const parts: BufferGeometry[] = []
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      parts.push(
        paint(
          new CylinderGeometry(0.085, 0.055, H - 0.19, 20).translate(
            x * (L / 2 - 0.27),
            (H - 0.19) / 2,
            z * (W / 2 - 0.24),
          ),
          WOOD,
        ),
      )
  for (const { x, z, r } of POCKETS) {
    parts.push(
      paint(new CircleGeometry(r + 0.001, 32).rotateX(-Math.PI / 2).translate(x, H + 0.0012, z), HOLE),
    )
    // A metal lip on the outer side.
    const open = x === 0 ? Math.PI * 1.16 : Math.PI * 1.42
    const middle = Math.atan2(z, x === 0 ? 0 : Math.sign(x) * Math.abs(z))
    parts.push(
      paint(
        new TorusGeometry(r + 0.003, 0.0055, 6, 22, open)
          .rotateZ(middle - open / 2)
          .rotateX(Math.PI / 2)
          .translate(x, H + 0.0555, z),
        METAL,
      ),
    )
  }
  const sight = (x: number, z: number, turned: boolean) => {
    const [w, h] = turned ? [0.0055, 0.0115] : [0.0115, 0.0055]
    const shape = new Shape().moveTo(-w, 0).lineTo(0, -h).lineTo(w, 0).lineTo(0, h).closePath() as Shape
    return paint(new ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(x, H + 0.0564, z), INLAY)
  }
  for (const side of [-1, 1]) {
    for (const k of [-3, -2, -1, 1, 2, 3]) parts.push(sight((k * PL) / 8, side * (PW / 2 + 0.077), false))
    for (const k of [-1, 0, 1]) parts.push(sight(side * (PL / 2 + 0.077), (k * PW) / 4, true))
  }
  return join(parts)
}

/** The tip is at 0, the rest lies on the side of -x. */
function cueGeometry() {
  const piece = (from: number, to: number, a: number, b: number, tone: number) =>
    paint(
      new CylinderGeometry(a, b, to - from, 20).rotateZ(-Math.PI / 2).translate(-(from + to) / 2, 0, 0),
      tone,
    )
  return join([
    piece(0, 0.008, 0.0058, 0.0062, TIP),
    piece(0.008, 0.03, 0.0062, 0.0064, INLAY),
    piece(0.03, 0.74, 0.0064, 0.0103, MAPLE),
    piece(0.74, 0.76, 0.0104, 0.0106, METAL),
    piece(0.76, 1.45, 0.0106, 0.0148, WOOD),
  ])
}

export function ballGeometry(quality: ActiveQuality) {
  const [around, high] = quality === 'high' ? [40, 26] : quality === 'medium' ? [30, 20] : [22, 14]
  const geometry = new SphereGeometry(BALL, around, high)
  geometry.setAttribute(
    'number',
    new InstancedBufferAttribute(
      Float32Array.from({ length: 16 }, (_, i) => i),
      1,
    ),
  )
  return geometry
}

/** One small rectangle for every part of every trail. The shader decides where it is, see shaders/trails.ts. */
function trailGeometry() {
  const lists = { table: [], tableNext: [], bracket: [], bracketNext: [], way: [] } as Record<
    string,
    number[]
  >
  for (const { ball, share, table, bracket } of trails())
    for (let i = 0; i + 1 < share.length; i++) {
      const push = (name: string, points: typeof table, ...at: number[]) =>
        at.forEach((k) => {
          const { x, y } = points[Math.max(0, Math.min(points.length - 1, k))]!
          lists[name]!.push(x, y)
        })
      push('table', table, i, i + 1)
      push('tableNext', table, i - 1, i + 2)
      push('bracket', bracket, i, i + 1)
      push('bracketNext', bracket, i - 1, i + 2)
      lists.way!.push(share[i]!, share[i + 1]!, ball, (i ? 0 : 1) + (i + 2 < share.length ? 0 : 2))
    }
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  for (const [name, list] of Object.entries(lists))
    geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(list), 4))
  geometry.instanceCount = lists.way!.length / 4
  return geometry
}

export const breakStock = new Stock({
  wood: woodGeometry,
  details: detailGeometry,
  cue: cueGeometry,
  trails: trailGeometry,
})

/** Turn of every ball in the rack, so the numbers look in different directions. */
export const startTurns = () => {
  const random = seeded(29)
  return Array.from({ length: 16 }, () => ({ tilt: (random() - 0.5) * 1.5, turn: random() * Math.PI * 2 }))
}
