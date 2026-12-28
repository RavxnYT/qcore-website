import { ShapeGeometry } from 'three'
import { seeded, toShape } from '../mark-geometry'
import { Assembly, cutPlate, rectangle, slant, withHoles } from './assembly'
import { addFan, markOutline } from './case-parts'
import { BOARD, SOCKET } from './sizes'

/** Every part looks along +z and has its own middle as origin. */
export function boardGeometry() {
  const part = new Assembly()
  const [w, h] = [BOARD.width / 2, BOARD.height / 2]
  part.plate('board', rectangle(BOARD.width, BOARD.height), 0.01, 0.0015)
  const [sx, sy] = SOCKET
  // Socket: a metal frame with a lever.
  part.plate('metal', withHoles(rectangle(0.115, 0.125), [[0, 0, 0.044]]), 0.012, 0.002, {
    at: [sx, sy, 0.01],
  })
  part.box('chip', [0.09, 0.09, 0.006], { at: [sx, sy, 0.008] })
  part.rod('metal', 0.0025, 0.12, { at: [sx + 0.066, sy, 0.018] }, 8)
  // Coolers of the voltage regulators, above and left of the socket.
  const cooler = (width: number, height: number, x: number, y: number, count: number, upright: boolean) => {
    part.block('metal', [width, height, 0.03], 0.004, { at: [x, y, 0.02] })
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count - 0.5
      part.box(
        'metal',
        upright ? [width * 0.94, height / count / 2, 0.022] : [width / count / 2, height * 0.94, 0.022],
        {
          at: upright ? [x, y + t * height, 0.045] : [x + t * width, y, 0.045],
        },
      )
    }
  }
  cooler(0.2, 0.045, sx - 0.01, sy + 0.125, 14, false)
  cooler(0.048, 0.2, sx - 0.115, sy, 12, true)
  // Cover of the connectors, with light bars.
  part.plate('plastic', cutPlate(0.085, 0.3, 0.04), 0.065, 0.005, { at: [-w + 0.046, h - 0.165, 0.037] })
  for (let i = 0; i < 4; i++)
    part.plate('led', slant(0.007, 0.055, 0.03), 0.003, 0, { at: [-w + 0.03 + i * 0.013, h - 0.08, 0.071] })
  // Memory slots.
  for (let i = 0; i < 4; i++) {
    part.box('plastic', [0.0115, 0.29, 0.016], { at: [0.099 + i * 0.022, 0.112, 0.012] })
    for (const end of [-1, 1])
      part.box('print', [0.012, 0.012, 0.022], { at: [0.099 + i * 0.022, 0.112 + end * 0.15, 0.015] })
  }
  // Card slots, the first one in a metal shield.
  part.block('metal', [0.32, 0.024, 0.02], 0.003, { at: [-0.055, -0.098, 0.014] })
  part.box('plastic', [0.3, 0.008, 0.021], { at: [-0.055, -0.098, 0.0145] })
  for (const y of [-0.18, -0.255])
    part.box('plastic', [y < -0.2 ? 0.3 : 0.1, 0.018, 0.018], { at: [y < -0.2 ? -0.055 : -0.155, y, 0.013] })
  // Chipset cooler with the Q.
  part.plate('metal', cutPlate(0.13, 0.13, 0.035), 0.02, 0.003, { at: [0.155, -0.185, 0.016] })
  part.add('mark', new ShapeGeometry(toShape(markOutline(0.062))), { at: [0.155, -0.185, 0.0275] })
  // Cooler of the second drive.
  part.plate('metal', cutPlate(0.19, 0.045, 0.014), 0.012, 0.002, { at: [-0.05, -0.218, 0.013] })
  // Power plugs, drive plugs, front plugs.
  part.block('plastic', [0.024, 0.11, 0.028], 0.003, { at: [w - 0.018, 0.1, 0.018] })
  part.block('plastic', [0.075, 0.022, 0.026], 0.003, { at: [-0.1, h - 0.018, 0.017] })
  for (let i = 0; i < 3; i++)
    part.block('plastic', [0.02, 0.032, 0.026], 0.002, { at: [w - 0.015, -0.055 - i * 0.04, 0.017] })
  for (let i = 0; i < 6; i++)
    part.box('plastic', [0.034, 0.012, 0.018], { at: [-0.2 + i * 0.056, -h + 0.014, 0.012] })
  // Round and square small parts around the socket and near the slots.
  const random = seeded(5)
  for (let i = 0; i < 9; i++)
    part.rod(
      'metal',
      0.0065,
      0.018,
      { at: [sx - 0.07 + i * 0.0165, sy + 0.088, 0.014], turn: [Math.PI / 2, 0, 0] },
      10,
    )
  for (let i = 0; i < 8; i++)
    part.box('chip', [0.014, 0.014, 0.01], { at: [sx - 0.077, sy - 0.07 + i * 0.02, 0.01] })
  for (let i = 0; i < 42; i++) {
    const [x, y] = [(random() - 0.5) * 0.46, -0.28 + random() * 0.3]
    const large = random() > 0.8
    part.box(
      large ? 'chip' : random() > 0.5 ? 'gold' : 'print',
      large ? [0.02, 0.014, 0.006] : [0.0055, 0.003, 0.004],
      {
        at: [x, y, 0.007],
        turn: [0, 0, random() > 0.5 ? Math.PI / 2 : 0],
      },
    )
  }
  for (const x of [-w + 0.015, 0.03, w - 0.015])
    for (const y of [-h + 0.015, -0.02, h - 0.015])
      part.ring('gold', 0.0055, 0.0095, { at: [x, y, 0.0056] }, 16)
  return part.build()
}

export function cpuGeometry() {
  const part = new Assembly()
  part.plate('board', rectangle(0.088, 0.088), 0.004, 0.0006)
  part.plate('metal', cutPlate(0.074, 0.074, 0.009), 0.008, 0.002, { at: [0, 0, 0.0055] })
  part.block('metal', [0.058, 0.066, 0.006], 0.0015, { at: [0, 0, 0.009] })
  // Engraved lines instead of a maker's name.
  for (const [y, width] of [
    [0.018, 0.034],
    [0.009, 0.024],
    [0, 0.03],
  ] as const)
    part.box('chip', [width, 0.0022, 0.0004], { at: [-0.022 + width / 2, y, 0.0121] })
  part.add('mark', new ShapeGeometry(toShape(markOutline(0.014))), { at: [0.016, -0.02, 0.0123] })
  for (let i = 0; i < 11; i++)
    for (const side of [-1, 1]) {
      part.box('gold', [0.003, 0.004, 0.0016], { at: [side * 0.0405, -0.033 + i * 0.0066, 0.0026] })
      part.box('gold', [0.004, 0.003, 0.0016], { at: [-0.033 + i * 0.0066, side * 0.0405, 0.0026] })
    }
  part.disc('gold', 0.0022, { at: [-0.039, -0.039, 0.0022] }, 3)
  return part.build()
}

/** Water cooler: block on the processor, two hoses, radiator with three fans. Origin: the block. */
export function coolerGeometry() {
  const part = new Assembly()
  part.rod('plastic', 0.064, 0.05, { at: [0, 0, 0.01], turn: [Math.PI / 2, 0, 0] }, 48)
  part.rod('metal', 0.0655, 0.012, { at: [0, 0, -0.012], turn: [Math.PI / 2, 0, 0] }, 48)
  part.ring('led', 0.05, 0.0585, { at: [0, 0, 0.0358] }, 64)
  part.disc('chip', 0.049, { at: [0, 0, 0.0355] }, 48)
  part.add('mark', new ShapeGeometry(toShape(markOutline(0.052))), { at: [0, 0, 0.0365] })
  // Radiator below the roof of the case.
  const [x, y, z] = RADIATOR
  part.block('plastic', [0.82, 0.05, 0.014], 0.003, { at: [x, y, z + 0.118] })
  part.block('plastic', [0.82, 0.05, 0.014], 0.003, { at: [x, y, z - 0.118] })
  for (const side of [-1, 1])
    part.block('plastic', [0.04, 0.052, 0.25], 0.004, { at: [x + side * 0.39, y, z] })
  part.box('fins', [0.745, 0.04, 0.222], { at: [x, y, z] })
  for (const offset of [-0.25, 0, 0.25])
    addFan(part, { at: [x + offset, y - 0.052, z], turn: [Math.PI / 2, 0, 0] })
  for (const side of [-1, 1])
    part.tube(
      'rubber',
      [
        [side * 0.02, 0.055, 0.0],
        [side * 0.022 + 0.05, 0.1, 0.09],
        [0.3 + side * 0.03, 0.13, 0.13],
        [x + 0.33 + side * 0.028, y - 0.08, z + 0.03],
        [x + 0.36 + side * 0.02, y - 0.02, z],
      ],
      0.0125,
      36,
    )
  return part.build()
}
/** Middle of the radiator, from the block. */
export const RADIATOR = [0.17, 0.243, 0.125] as const

/** Four memory modules. They stand on the board, so their long light bars look at the viewer. */
export function ramGeometry() {
  const part = new Assembly()
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.022
    const turn = [0, Math.PI / 2, 0] as const
    part.plate('board', rectangle(0.084, 0.274), 0.003, 0, { at: [x, 0, 0], turn })
    part.plate('shell', cutPlate(0.082, 0.278, 0.03), 0.0115, 0.002, { at: [x, 0, 0.006], turn })
    part.box('gold', [0.0036, 0.25, 0.008], { at: [x, 0, -0.04] })
    part.box('led', [0.0085, 0.262, 0.013], { at: [x, 0, 0.052] }, (_x, y) => y / 0.262 + 0.5)
    // Slanted lines pressed into the side.
    for (const side of [-1, 1])
      for (let k = 0; k < 5; k++)
        part.plate('metal', slant(0.004, 0.044, 0.026), 0.0012, 0, {
          at: [x + side * 0.0062, -0.09 + k * 0.045, 0.006],
          turn: [0, (side * Math.PI) / 2, 0],
        })
  }
  return part.build()
}

export function ssdGeometry() {
  const part = new Assembly()
  part.plate('board', rectangle(0.167, 0.046), 0.004, 0.0005)
  for (const x of [-0.03, 0.014]) part.block('chip', [0.036, 0.034, 0.007], 0.0012, { at: [x, 0, 0.005] })
  part.block('metal', [0.026, 0.026, 0.006], 0.0012, { at: [0.053, 0, 0.0045] })
  part.box('print', [0.058, 0.006, 0.0004], { at: [-0.012, 0.0095, 0.0087] })
  for (let i = 0; i < 3; i++)
    part.plate('mark', slant(0.003, 0.011, 0.006), 0.0004, 0, { at: [-0.034 + i * 0.007, -0.006, 0.0087] })
  for (let i = 0; i < 13; i++)
    if (i !== 9) part.box('gold', [0.008, 0.0022, 0.0046], { at: [0.0795, -0.018 + i * 0.003, 0] })
  part.ring('gold', 0.0035, 0.006, { at: [-0.079, 0, 0.0022] }, 14)
  for (let i = 0; i < 8; i++)
    part.box('gold', [0.0024, 0.0044, 0.0024], { at: [-0.058 + (i % 2) * 0.005, -0.016 + i * 0.0045, 0.003] })
  return part.build()
}
