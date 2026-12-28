import { Euler, MathUtils, Matrix4, type PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { BALL_HEIGHT } from '../../shaders/break'
import { BALL, TABLE } from '../lounge/plan'
import { AIM, ballAt, BREAK, pathOf, wayAt } from './recording'
import type { cueAt, Shot } from './timeline'

const turn = new Matrix4()
const move = new Matrix4()
const euler = new Euler()

/**
 * Places the table in front of the camera of the site, so that it looks as if the camera had moved. The camera itself
 * stays where it is, because all chapters share it.
 */
export function placeTable(target: Matrix4, camera: PerspectiveCamera, shot: Shot) {
  const view = 2 * Math.tan(MathUtils.degToRad(camera.fov) / 2) * shot.distance
  target.copy(camera.matrixWorld)
  target.multiply(move.makeTranslation(shot.right * view, shot.up * view, -shot.distance))
  euler.set(-shot.pitch, shot.yaw, 0, 'YXZ')
  target.multiply(turn.makeRotationFromEuler(euler).invert())
  return target.multiply(move.makeTranslation(-shot.x, -TABLE.height, -shot.z))
}

const inverse = new Matrix4()
const eye = new Vector3()
const ray = new Vector3()
/** Which point of the table, at the height of the balls, is seen at a place on the screen in pixels. */
export function screenToTable(table: Matrix4, camera: PerspectiveCamera, width: number, height: number) {
  inverse.copy(table).invert()
  eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse)
  const from = eye.clone()
  return {
    eye: from,
    at(x: number, y: number) {
      ray
        .set((x / width) * 2 - 1, 1 - (y / height) * 2, 0.5)
        .unproject(camera)
        .applyMatrix4(inverse)
        .sub(from)
      const steps = (BALL_HEIGHT - from.y) / ray.y
      return { x: from.x + ray.x * steps, z: from.z + ray.z * steps }
    },
  }
}

/** How a ball has turned on its way. It rolls without slipping, so the turn follows from the way alone. */
export class Rolling {
  readonly paths = BREAK.map((_, ball) => pathOf(ball))
  private turns: Quaternion[][]
  private axis = new Vector3()
  private step = new Quaternion()

  constructor(start: ReadonlyArray<{ tilt: number; turn: number }>) {
    this.turns = this.paths.map(({ points }, ball) => {
      const { tilt, turn: around } = start[ball]!
      const list = [new Quaternion().setFromEuler(new Euler(tilt, around, 0, 'YXZ'))]
      points.slice(1).forEach((point, i) => {
        const roll = this.roll(ball, i, point.way - points[i]!.way)
        list.push(list[i]!.clone().premultiply(roll))
      })
      return list
    })
  }
  private roll(ball: number, i: number, way: number) {
    const { points } = this.paths[ball]!
    const [a, b] = [points[i]!, points[i + 1] ?? points[i]!]
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1
    this.axis.set((b.z - a.z) / length, 0, -(b.x - a.x) / length)
    return this.step.setFromAxisAngle(this.axis, way / BALL)
  }
  at(ball: number, time: number, place: Vector3, turned: Quaternion) {
    const path = this.paths[ball]!
    const way = wayAt(path, ball, time)
    let i = path.points.length - 1
    while (i > 0 && path.points[i]!.way > way) i--
    turned.copy(this.turns[ball]![i]!).premultiply(this.roll(ball, i, way - path.points[i]!.way))
    const { x, z } = ballAt(ball, time)
    place.set(x, BALL_HEIGHT, z)
    return way / path.length
  }
}

/** The cue lies on the line of the shot, its thick end a little higher. */
export function placeCue(target: Matrix4, { gap, lift }: ReturnType<typeof cueAt>) {
  const { x, z } = ballAt(0, 0)
  const away = BALL + gap
  target.makeTranslation(x - Math.cos(AIM) * away, BALL_HEIGHT + 0.003 + lift, z - Math.sin(AIM) * away)
  return target.multiply(turn.makeRotationFromEuler(euler.set(0, -AIM, -0.062, 'YXZ')))
}
