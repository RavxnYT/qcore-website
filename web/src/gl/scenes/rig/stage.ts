import { smoothstep } from '../desk/path'
import { BOARD_AT, SHROUD, SOCKET } from './sizes'
import type { RigPartId } from './timeline'

type Triple = readonly [number, number, number]
type Target = {
  /** Place on the screen when the PC is open: x and y in shares of the stage, z toward the viewer. */
  at: Triple
  /** Size compared to the open PC. Small parts come closer, or nobody would recognise them. */
  grow: number
  /** Own turn of the part, added to the turn of the whole PC. */
  turn: Triple
  /** How much lower than the end of its line the name stands, in shares of the height. */
  name?: number
  /** Another place for the end of the line, if the usual one is on the wrong side. */
  anchor?: Triple
}
type Part = {
  /** Middle and turn of the part inside the closed PC. */
  home: { at: Triple; turn: Triple }
  /** Wide screens and upright screens. */
  wide: Target
  tall: Target
  /** Where the line of the name touches the part, in the space of the part. */
  anchor: Triple
  /** Column of the name. */
  side: 'left' | 'right'
}

const onBoard = (x: number, y: number, z: number): Triple => [
  BOARD_AT[0] + x,
  BOARD_AT[1] + y,
  BOARD_AT[2] + z,
]
const none: Triple = [0, 0, 0]

export const RIG: Record<RigPartId, Part> = {
  case: {
    home: { at: [0.456, 0, 0], turn: none },
    wide: { at: [0.39, 0.07, 0], grow: 0.84, turn: [0, -0.35, 0] },
    tall: { at: [0.27, 0.235, -0.3], grow: 0.8, turn: [0, -0.4, 0] },
    anchor: [0.03, 0.36, 0.2],
    side: 'right',
  },
  board: {
    home: { at: BOARD_AT, turn: none },
    wide: { at: [0.0, 0.06, -0.5], grow: 1.02, turn: [0, 0.12, 0] },
    tall: { at: [-0.05, 0.045, -0.5], grow: 1, turn: [0, 0.1, 0] },
    anchor: [-0.2, -0.2, 0.01],
    side: 'left',
  },
  cpu: {
    home: { at: onBoard(SOCKET[0], SOCKET[1], 0.014), turn: none },
    wide: { at: [-0.335, 0.04, 0.4], grow: 2.4, turn: [-0.12, 0.6, 0] },
    tall: { at: [-0.12, 0.155, 0.4], grow: 1.9, turn: [-0.1, 0.25, 0] },
    anchor: [-0.03, 0.02, 0.01],
    side: 'left',
  },
  cooler: {
    home: { at: onBoard(SOCKET[0], SOCKET[1], 0.06), turn: none },
    wide: { at: [-0.31, 0.2, 0.2], grow: 0.92, turn: [-0.62, 0.2, 0] },
    tall: { at: [-0.12, 0.3, 0.1], grow: 0.85, turn: [-0.5, 0.1, 0] },
    anchor: [-0.05, 0, 0.03],
    side: 'left',
  },
  gpu: {
    home: { at: [-0.13, -0.075, -0.02], turn: [Math.PI / 2, 0, 0] },
    wide: { at: [0.03, -0.27, 0.5], grow: 1.08, turn: [0.1, 0.3, 0], name: -0.04 },
    tall: {
      at: [0.02, -0.135, 0.5],
      grow: 1.05,
      turn: [0.12, 0.35, 0],
      name: 0.04,
      anchor: [0.13, -0.115, 0.05],
    },
    anchor: [0.29, 0.02, 0.05],
    side: 'right',
  },
  ram: {
    home: { at: onBoard(0.132, 0.112, 0.06), turn: none },
    wide: { at: [0.19, 0.27, 0.3], grow: 1.12, turn: [0, 1.0, 0] },
    tall: { at: [0.2, 0.065, 0.3], grow: 1.05, turn: [0, 1.0, 0] },
    anchor: [0.03, 0.05, 0.05],
    side: 'right',
  },
  ssd: {
    home: { at: onBoard(-0.05, -0.028, 0.014), turn: none },
    wide: { at: [0.315, -0.29, 0.6], grow: 1.75, turn: [-0.25, 0.3, 0.1], name: 0.02 },
    tall: {
      at: [0.16, -0.285, 0.6],
      grow: 1.6,
      turn: [-0.2, 0.2, 0.12],
      name: 0.055,
      anchor: [0.02, -0.015, 0.006],
    },
    anchor: [0.05, 0, 0.006],
    side: 'right',
  },
  psu: {
    home: { at: [-0.29, SHROUD - 0.117, -0.02], turn: none },
    wide: { at: [-0.32, -0.25, 0.2], grow: 0.95, turn: [0.35, 0.15, 0], name: 0.03 },
    tall: {
      at: [-0.18, -0.285, 0.2],
      grow: 1,
      turn: [0.35, 0.15, 0],
      name: 0.1,
      anchor: [0.09, -0.07, 0.15],
    },
    anchor: [-0.12, 0.06, 0.15],
    side: 'left',
  },
}
/** Height of the floating header with its distance to the screen, in pixels. */
const HEADER = 84

/**
 * Place and size of the PC in shares of the view height, for any screen. `open` is 0 for the closed PC.
 * `text` is 1 while a text stands beside or below it, and `textTop` is where that text begins, in pixels.
 */
export function rigStage(width: number, height: number, open: number, text: number, textTop = height * 0.68) {
  const aspect = width / height
  /** 1 on upright screens. */
  const tall = smoothstep(1.05, 0.78, aspect)
  // Room for the parts: on wide screens limited by the height, on upright ones by the width.
  const roomX = Math.min(1.12, aspect * (0.7 + 0.3 * tall))
  // The header floats above the picture. On low screens that is a large part of the height.
  const header = HEADER / height
  const roomY = Math.min(1, (1 - header) / 0.9)
  const beside = smoothstep(1, 1.35, aspect)

  // Above the text there is less room than beside it. The closed PC looks a little higher than its size.
  const above = Math.max(0.12, textTop / height - header - 0.02)
  const closed = mix(
    Math.min(0.56, above / 1.24, aspect * 0.82),
    Math.min(0.56 * roomY, aspect * 0.86),
    beside,
  )
  const closedY = mix(0.5 - header - above / 2, -Math.min(0.11, header / 2), beside)

  // Parts stand closer together on almost square screens, so they are smaller there. On small phones the names take a
  // larger share of the screen.
  const narrow = Math.min(1, (roomX + 0.1) / 0.98)
  const upright = 0.235 + 0.085 * smoothstep(540, 1050, height)
  const opened = Math.min((0.5 * (1 - tall) * narrow + upright * tall) * roomY, aspect * 0.62)
  return {
    tall,
    roomX,
    roomY,
    size: mix(closed, opened, open),
    x: text * beside * Math.min(0.42, aspect * 0.2),
    y: mix(-Math.min(0.11, header / 2), closedY, text),
  }
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
