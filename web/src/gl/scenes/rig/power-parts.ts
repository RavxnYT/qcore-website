import { ShapeGeometry } from 'three'
import { toShape } from '../mark-geometry'
import { Assembly, cutPlate, rectangle, slant, withHoles } from './assembly'
import { markOutline } from './case-parts'

/** Graphics card, seen from its three fans. Its lower edge goes into the board. */
export function gpuGeometry() {
  const part = new Assembly()
  const holes = [-0.212, 0, 0.212].map((x) => [x, 0, 0.0955] as const)
  // Front cover with openings for the fans, and a second, narrower layer that gives it depth.
  part.plate('shell', withHoles(cutPlate(0.66, 0.262, 0.07), holes), 0.03, 0.005, { at: [0, 0, 0.042] }, 40)
  part.plate(
    'plastic',
    withHoles(cutPlate(0.644, 0.248, 0.06), holes),
    0.05,
    0.003,
    { at: [0, 0, 0.004] },
    32,
  )
  for (const [x] of holes) {
    part.ring('led', 0.0885, 0.0945, { at: [x, 0, 0.037] }, 56)
    part.rotor(0.086, 11, { at: [x, 0, 0.034] })
  }
  // Light bars between the fans.
  for (const x of [-0.106, 0.106])
    for (const [y, lean] of [
      [0.105, -0.022],
      [-0.105, 0.022],
    ] as const)
      for (let i = 0; i < 2; i++)
        part.plate('led', slant(0.006, 0.03, lean), 0.002, 0, { at: [x - 0.008 + i * 0.016, y, 0.058] })
  // Cooling fins behind the fans.
  part.box('fins', [0.62, 0.225, 0.045], { at: [0, 0, -0.018] })
  // Board and back plate with a cut-out pattern.
  part.plate('board', rectangle(0.6, 0.235), 0.005, 0, { at: [-0.015, -0.004, -0.043] })
  part.plate('metal', cutPlate(0.65, 0.25, 0.05), 0.008, 0.002, { at: [0, 0, -0.052] })
  for (let i = 0; i < 5; i++)
    part.plate('inner', slant(0.012, 0.13, 0.075), 0.002, 0, { at: [0.12 + i * 0.03, 0, -0.0565] })
  part.box('gold', [0.29, 0.018, 0.004], { at: [-0.12, -0.13, -0.043] })
  // The edge that looks through the glass: name line in the light of the PC and the Q.
  part.box('led', [0.36, 0.005, 0.007], { at: [-0.09, 0.1312, 0.026] }, (x) => x / 0.36 + 0.5)
  part.add('mark', new ShapeGeometry(toShape(markOutline(0.05))), {
    at: [0.19, 0.1285, -0.005],
    turn: [-Math.PI / 2, 0, 0],
  })
  part.block('plastic', [0.05, 0.016, 0.022], 0.002, { at: [0.265, 0.13, -0.02] })
  // Slot plate with openings and picture outputs.
  part.box('metal', [0.005, 0.29, 0.105], { at: [-0.334, -0.004, 0] })
  for (let i = 0; i < 4; i++)
    part.box('inner', [0.007, 0.04, 0.02], { at: [-0.335, -0.09 + i * 0.054, -0.03] })
  for (let i = 0; i < 8; i++)
    part.box('inner', [0.007, 0.018, 0.04], { at: [-0.335, -0.1 + i * 0.027, 0.02] })
  return part.build()
}

/** Power supply: fan on top, label on the side, cables toward the front. */
export function psuGeometry() {
  const part = new Assembly()
  part.block('shell', [0.333, 0.17, 0.3], 0.006)
  // Fan behind a grille.
  const top = [-Math.PI / 2, 0, 0] as const
  part.disc('inner', 0.118, { at: [0, 0.0856, 0], turn: top }, 40)
  part.ring('metal', 0.118, 0.124, { at: [0, 0.0862, 0], turn: top }, 48)
  part.rotor(0.112, 9, { at: [0, 0.088, 0], turn: top })
  for (const radius of [0.045, 0.07, 0.095])
    part.ring('metal', radius - 0.0016, radius + 0.0016, { at: [0, 0.0985, 0], turn: top }, 40)
  for (let i = 0; i < 4; i++)
    part.box('metal', [0.236, 0.0025, 0.0032], { at: [0, 0.0975, 0], turn: [0, (i * Math.PI) / 4, 0] })
  part.disc('mark', 0.021, { at: [0, 0.0995, 0], turn: top }, 6)
  // Label side.
  part.plate('inner', cutPlate(0.29, 0.125, 0.035), 0.003, 0, { at: [0, 0, 0.151] })
  for (let i = 0; i < 6; i++)
    part.plate('led', slant(0.01, 0.052, 0.03), 0.002, 0, { at: [-0.1 + i * 0.022, 0.012, 0.1535] })
  for (const [y, width] of [
    [0.028, 0.09],
    [0.012, 0.07],
    [-0.004, 0.08],
  ] as const)
    part.box('print', [width, 0.005, 0.001], { at: [0.03 + width / 2, y, 0.153] })
  part.box('print', [0.24, 0.0016, 0.001], { at: [0, -0.034, 0.153] })
  // Back: honeycomb, socket and switch.
  for (let row = 0; row < 7; row++)
    for (let column = 0; column < 10; column++)
      part.disc(
        'inner',
        0.0092,
        {
          at: [-0.1672, -0.062 + row * 0.0205, -0.128 + column * 0.0205 + (row % 2) * 0.01],
          turn: [0, -Math.PI / 2, 0],
        },
        6,
      )
  part.block('plastic', [0.012, 0.05, 0.068], 0.002, { at: [-0.168, -0.03, 0.1] })
  part.block('plastic', [0.014, 0.03, 0.02], 0.002, { at: [-0.169, 0.035, 0.1] })
  // Woven cables with plugs.
  for (let i = 0; i < 6; i++) {
    const z = -0.1 + i * 0.036
    const drop = 0.028 * Math.sin(i * 1.7)
    part.tube(
      'rubber',
      [
        [0.165, 0.02, z],
        [0.22, 0.026, z * 0.9],
        [0.27, 0.075 + drop, z * 0.62],
        [0.292, 0.15 + drop, z * 0.45],
      ],
      0.0088,
      16,
    )
    part.block('plastic', [0.03, 0.034, 0.018], 0.002, {
      at: [0.294, 0.166 + drop, z * 0.44],
      turn: [0, 0, -0.2],
    })
    part.box('gold', [0.02, 0.005, 0.01], { at: [0.297, 0.185 + drop, z * 0.44], turn: [0, 0, -0.2] })
  }
  return part.build()
}
