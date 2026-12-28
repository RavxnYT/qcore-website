import { BufferAttribute, BufferGeometry, ExtrudeGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { seeded, toShape, type Point } from '../mark-geometry'
import { Stock } from '../stock'

/** Surfaces, see TONES in shaders/trophy.ts. */
export const GOLD = 0
export const INSIDE = 1
export const STONE = 2
export const PLATE = 3

/** The cup is 1 high. Its front face looks to +z, and the logo is engraved there. */
export const MARK_AT = { y: 0.735, height: 0.2 }

type Ring = readonly [radius: number, y: number]
/** Share of each side that is cut off at the corners. The narrow faces catch the light. */
const CUT = 0.13

/**
 * A six-sided body along a profile: distance of the faces from the axis, and height. Faces are flat around the axis and
 * smooth from ring to ring, except where the profile bends sharply.
 */
function hexagon(profile: readonly Ring[], tone: number, inwards = false) {
  const position: number[] = []
  const normal: number[] = []
  const side = (k: number, radius: number, end: number) => {
    const angle = (k * Math.PI) / 3
    const half = radius * Math.tan(Math.PI / 6) * (1 - CUT) * end
    return [
      Math.sin(angle) * radius + Math.cos(angle) * half,
      Math.cos(angle) * radius - Math.sin(angle) * half,
    ] as const
  }
  /** Direction of the profile at its parts, as outward and upward share of the normal. */
  const parts = profile.slice(1).map(([r, y], i) => {
    const [r0, y0] = profile[i]!
    const length = Math.hypot(r - r0, y - y0) || 1
    return [(y - y0) / length, -(r - r0) / length] as const
  })
  const smooth = (part: number, neighbour: number) => {
    const [a, b] = [parts[part]!, parts[neighbour] ?? parts[part]!]
    // Bends of more than about 35 degrees stay sharp.
    if (a[0] * b[0] + a[1] * b[1] < 0.82) return a
    const length = Math.hypot(a[0] + b[0], a[1] + b[1])
    return [(a[0] + b[0]) / length, (a[1] + b[1]) / length] as const
  }
  const sign = inwards ? -1 : 1
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[r0, y0], [r1, y1]] = [profile[i]!, profile[i + 1]!]
    const [low, high] = [smooth(i, i - 1), smooth(i, i + 1)]
    for (let k = 0; k < 6; k++)
      for (const corner of [false, true]) {
        const angle = ((k + (corner ? 0.5 : 0)) * Math.PI) / 3
        const at = (r: number, second: boolean) =>
          corner ? (second ? side(k + 1, r, -1) : side(k, r, 1)) : side(k, r, second ? 1 : -1)
        const [a, b, c, d] = [at(r0, false), at(r0, true), at(r1, true), at(r1, false)]
        const vertex = (
          [x, z]: readonly [number, number],
          y: number,
          [out, up]: readonly [number, number],
        ) => {
          position.push(x, y, z)
          normal.push(Math.sin(angle) * out * sign, up * sign, Math.cos(angle) * out * sign)
        }
        const quad = [
          () => vertex(a, y0, low),
          () => vertex(b, y0, low),
          () => vertex(c, y1, high),
          () => vertex(a, y0, low),
          () => vertex(c, y1, high),
          () => vertex(d, y1, high),
        ]
        ;(inwards ? quad.reverse() : quad).forEach((add) => add())
      }
  }
  return toned(position, normal, tone)
}
function toned(position: ArrayLike<number>, normal: ArrayLike<number>, tone: number) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(position), 3))
  geometry.setAttribute('normal', new BufferAttribute(Float32Array.from(normal), 3))
  geometry.setAttribute(
    'tone',
    new BufferAttribute(new Float32Array(geometry.getAttribute('position').count).fill(tone), 1),
  )
  return geometry
}

/** Handles with the slope of the chevrons on the sign: they point outward. */
function handle(side: number) {
  const outer: Point[] = [
    [0.2, 0.905],
    [0.335, 0.905],
    [0.43, 0.745],
    [0.26, 0.475],
    [0.13, 0.475],
  ]
  const inner: Point[] = [
    [0.13, 0.515],
    [0.236, 0.515],
    [0.38, 0.745],
    [0.312, 0.862],
    [0.2, 0.862],
  ]
  const points = [...outer, ...inner].map(([x, y]) => [x * side, y] as const)
  const shape = new ExtrudeGeometry(toShape(side > 0 ? points : points.toReversed()), {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelOffset: -0.008,
    bevelSegments: 1,
  }).translate(0, 0, -0.015)
  const result = toned(shape.getAttribute('position').array, shape.getAttribute('normal').array, GOLD)
  shape.dispose()
  return result
}

const BOWL: readonly Ring[] = [
  [0.052, 0.4],
  [0.115, 0.445],
  [0.165, 0.51],
  [0.193, 0.59],
  [0.206, 0.68],
  [0.213, 0.78],
  [0.226, 0.87],
  [0.25, 0.935],
  [0.258, 0.95],
]
const join = (parts: BufferGeometry[]) => {
  const result = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return result
}

const cup = () =>
  join([
    hexagon(BOWL, GOLD),
    // Rim, then down the inside.
    hexagon(
      [
        [0.258, 0.95],
        [0.254, 0.957],
        [0.243, 0.957],
        [0.238, 0.95],
      ],
      GOLD,
    ),
    hexagon(
      BOWL.map(([r, y]) => [Math.max(0.01, r - 0.02), Math.max(0.42, y)] as const),
      INSIDE,
      true,
    ),
    handle(1),
    handle(-1),
  ])
const foot = () =>
  join([
    // Stem with a knot.
    hexagon(
      [
        [0.135, 0.172],
        [0.128, 0.19],
        [0.07, 0.225],
        [0.044, 0.28],
        [0.04, 0.315],
        [0.068, 0.33],
        [0.074, 0.352],
        [0.068, 0.374],
        [0.042, 0.388],
        [0.052, 0.4],
      ],
      GOLD,
    ),
    // Two steps of dark stone with a golden edge between them.
    hexagon(
      [
        [0.245, 0],
        [0.245, 0.012],
        [0.238, 0.02],
        [0.225, 0.095],
        [0.217, 0.103],
        [0.19, 0.103],
      ],
      STONE,
    ),
    hexagon(
      [
        [0.19, 0.103],
        [0.19, 0.113],
        [0.176, 0.113],
      ],
      GOLD,
    ),
    hexagon(
      [
        [0.176, 0.113],
        [0.168, 0.166],
        [0.162, 0.172],
        [0.12, 0.172],
      ],
      STONE,
    ),
    // The plate for the name of the winner, on the front of the lower step.
    plate(),
  ])
function plate() {
  const [x, low, high] = [0.092, 0.032, 0.083]
  const z = (y: number) => 0.238 - ((y - 0.02) / 0.075) * 0.013 + 0.0016
  const corners = [
    [-x, low],
    [x, low],
    [x, high],
    [-x, low],
    [x, high],
    [-x, high],
  ] as const
  return toned(
    corners.flatMap(([px, y]) => [px, y, z(y)]),
    corners.flatMap(() => [0, 0.17, 0.985]),
    PLATE,
  )
}

/** Dust in the light of the lamp: place around the axis, and a random number. */
function dust() {
  const random = seeded(77)
  const geometry = new BufferGeometry()
  const values = Array.from({ length: 90 }, () => {
    const [angle, far] = [random() * Math.PI * 2, 0.12 + random() * 0.55]
    return [Math.cos(angle) * far, random() * 1.5, Math.sin(angle) * far * 0.6, random()]
  })
  geometry.setAttribute(
    'position',
    new BufferAttribute(Float32Array.from(values.flatMap(([x, y, z]) => [x!, y!, z!])), 3),
  )
  geometry.setAttribute('seed', new BufferAttribute(Float32Array.from(values.map((value) => value[3]!)), 1))
  return geometry
}

export const trophyStock = new Stock({ cup, foot, dust })
