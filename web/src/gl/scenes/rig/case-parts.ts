import { BufferAttribute, BufferGeometry } from 'three'
import { offsetOutline, type Point, UNIT_POINTS } from '../mark-geometry'
import { SHROUD } from './sizes'
import { Assembly, cutPlate, rectangle, slant, withHoles } from './assembly'

/**
 * Space of the PC: 1 unit is the height of the case. x points to the front of the case, y up, and z to the viewer,
 * who looks through the glass side.
 */
export const CASE = { width: 0.96, height: 1, depth: 0.48 } as const
const [X, Y, Z] = [CASE.width / 2, CASE.height / 2, CASE.depth / 2]
const WALL = 0.012
const FAN = 0.119

/** A 120 mm fan: frame, light ring, blades. It looks along +z of its place. */
export function addFan(
  part: Assembly,
  place: { at: readonly [number, number, number]; turn?: readonly [number, number, number] },
  { size = 0.25, light = true, depth = 0.05 } = {},
) {
  const { at, turn = [0, 0, 0] } = place
  const inner = size * 0.462
  part.plate('plastic', withHoles(rectangle(size, size), [[0, 0, inner]]), depth, 0.004, { at, turn }, 14)
  part.rotor(inner * 0.97, 9, { at, turn })
  if (!light) return
  const offset = depth / 2 + 0.0015
  // In front of the frame, whatever way the fan looks.
  const [rx, ry] = turn
  const front = [Math.sin(ry) * Math.cos(rx), -Math.sin(rx), Math.cos(ry) * Math.cos(rx)] as const
  part.ring('led', inner, inner + size * 0.028, {
    at: [at[0] + front[0] * offset, at[1] + front[1] * offset, at[2] + front[2] * offset],
    turn,
  })
}

/** Everything of the case that turns into a hologram: walls, feet, cover of the power supply. */
export function frameGeometry() {
  const part = new Assembly()
  const wall = (size: readonly [number, number, number], at: readonly [number, number, number]) =>
    part.block('shell', size, 0.004, { at })
  wall([CASE.width, WALL, CASE.depth], [0, -Y + WALL / 2, 0])
  wall([CASE.width, CASE.height, WALL], [0, 0, -Z + WALL / 2])
  // Top: a frame around an air vent.
  wall([CASE.width, WALL, 0.06], [0, Y - WALL / 2, Z - 0.03])
  wall([CASE.width, WALL, 0.06], [0, Y - WALL / 2, -Z + 0.03])
  wall([0.05, WALL, CASE.depth], [-X + 0.025, Y - WALL / 2, 0])
  wall([0.05, WALL, CASE.depth], [X - 0.025, Y - WALL / 2, 0])
  for (let i = 0; i < 22; i++)
    part.box('inner', [0.012, WALL * 0.6, CASE.depth - 0.11], {
      at: [-X + 0.07 + (i * (CASE.width - 0.14)) / 21, Y - WALL / 2, 0],
      turn: [0, 0.35, 0],
    })
  // Back with openings for the board, the cards and a fan.
  wall([WALL, CASE.height, 0.05], [-X + WALL / 2, 0, Z - 0.025])
  wall([WALL, CASE.height, 0.07], [-X + WALL / 2, 0, -Z + 0.035])
  wall([WALL, 0.09, CASE.depth], [-X + WALL / 2, Y - 0.045, 0])
  wall([WALL, 0.12, CASE.depth], [-X + WALL / 2, 0.0, 0])
  for (let i = 0; i < 6; i++)
    part.box('metal', [0.008, 0.024, 0.3], { at: [-X + 0.006, -0.08 - i * 0.034, 0] })
  addFan(part, { at: [-X + 0.045, 0.24, 0.05], turn: [0, Math.PI / 2, 0] }, { depth: 0.045 })
  // Cover above the power supply, with a cut toward the front.
  part.plate(
    'shell',
    [
      [-X + 0.01, -Y + 0.012],
      [X - 0.14, -Y + 0.012],
      [X - 0.14, SHROUD - 0.09],
      [X - 0.19, SHROUD],
      [-X + 0.01, SHROUD],
    ],
    0.012,
    0.003,
    { at: [0, 0, Z - 0.05] },
  )
  part.box('shell', [CASE.width - 0.2, 0.01, CASE.depth - 0.08], { at: [-0.095, SHROUD - 0.005, -0.03] })
  for (let i = 0; i < 4; i++)
    part.plate('led', slant(0.01, 0.07, 0.04), 0.003, 0, { at: [0.02 + i * 0.03, -0.385, Z - 0.0425] })
  // Posts beside the glass and feet.
  part.block('shell', [0.018, CASE.height, 0.018], 0.004, { at: [X - 0.009, 0, Z - 0.012] })
  for (const x of [-0.36, 0.36])
    for (const z of [-0.15, 0.15]) part.rod('rubber', 0.032, 0.025, { at: [x, -Y - 0.012, z] }, 18)
  return part.build()
}

/** The front of the case with its three fans. It slides out as one piece. Its own middle is the origin. */
export function frontGeometry() {
  const part = new Assembly()
  const turn = [0, Math.PI / 2, 0] as const
  const holes = [0.262, 0, -0.262].map((y) => [0, y, FAN] as const)
  part.plate('shell', withHoles(cutPlate(CASE.depth, CASE.height, 0.06), holes), 0.022, 0.005, {
    at: [0.026, 0, 0],
    turn,
  })
  for (const [, y] of holes) addFan(part, { at: [-0.013, y, 0], turn })
  // Light bars that point upward, as on the sign.
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++)
      part.plate('led', slant(0.007, 0.05, side * -0.03), 0.003, 0, {
        at: [0.0385, -0.2 + i * 0.1, side * -0.19],
        turn,
      })
  return part.build()
}

export function glassGeometry() {
  const part = new Assembly()
  part.plate('metal', cutPlate(CASE.width - 0.01, CASE.height - 0.02, 0.05), 0.008, 0.002)
  return part.build()
}

/** Lines of the hologram that stays when the scan has passed. */
export function hologramGeometry() {
  const points: number[] = []
  const line = (...values: number[]) => points.push(...values)
  const loop = (outline: Point[], z: number) =>
    outline.forEach(([x, y], i) => {
      const [nx, ny] = outline[(i + 1) % outline.length]!
      line(x, y, z, nx, ny, z)
    })
  const box = (x: number, y: number, z: number, at: readonly [number, number, number]) => {
    const outline = rectangle(x, y).map(([a, b]) => [a + at[0], b + at[1]] as const)
    loop(outline, at[2] - z / 2)
    loop(outline, at[2] + z / 2)
    for (const [a, b] of outline) line(a, b, at[2] - z / 2, a, b, at[2] + z / 2)
  }
  box(CASE.width, CASE.height, CASE.depth, [0, 0, 0])
  box(CASE.width - 0.03, CASE.height - 0.03, CASE.depth - 0.03, [0, 0, 0])
  // Cover of the power supply, tray of the board, vents on top.
  line(-X, SHROUD, Z, X - 0.19, SHROUD, Z, X - 0.19, SHROUD, Z, X - 0.14, SHROUD - 0.09, Z)
  line(X - 0.14, SHROUD - 0.09, Z, X - 0.14, -Y, Z, -X, SHROUD, Z, -X, SHROUD, -Z)
  loop(
    rectangle(0.53, 0.63).map(([x, y]) => [x - 0.15, y + 0.08] as const),
    -Z + 0.05,
  )
  for (let i = 0; i < 12; i++) {
    const x = -X + 0.09 + (i * (CASE.width - 0.18)) / 11
    line(x, Y, -Z + 0.06, x, Y, Z - 0.06)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  return geometry
}

export const markOutline = (size: number, grow = 0): Point[] =>
  offsetOutline(UNIT_POINTS, grow).map(([x, y]) => [x * size, y * size] as const)
