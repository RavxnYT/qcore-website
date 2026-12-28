import { type PerspectiveCamera, Vector3 } from 'three'
import { scrollState } from '@/motion/scroll-state'
import { deskCamera } from './path'

const look = new Vector3()
/** The chapter that has moved the camera. Only that one may put it back, whatever the order in which scenes run. */
let owner: string | null = null
export const own = (chapter: string) => void (owner = chapter)

/** Slides the picture without turning the camera. x and y are shares of half the view, right and up. */
export function slide(camera: PerspectiveCamera, x: number, y: number) {
  camera.projectionMatrix.elements[8] = -x
  camera.projectionMatrix.elements[9] = -y
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
/** Middle of a page box on the screen, in shares of half the view. */
export function middleOf(box: { x: number; y: number; width: number; height: number }) {
  const { width, height } = scrollState.viewport
  return {
    x: ((box.x + box.width / 2) / width) * 2 - 1,
    y: 1 - ((box.y + box.height / 2) / height) * 2,
  }
}

/** Moves the camera of the canvas to the desk, for the progress of C1. The monitor sits behind the logo box of the page. */
export function aim(camera: PerspectiveCamera, progress: number) {
  own('c1')
  const { width, height } = scrollState.viewport
  const { position, target, shift } = deskCamera(progress, width / height)
  camera.position.set(...position)
  camera.up.set(0, 1, 0)
  camera.lookAt(look.set(...target))
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
  const box = scrollState.anchors['hero-mark']
  if (!box) return
  const { x, y } = middleOf(box)
  slide(camera, x * shift, y * shift)
}
/** Puts the camera back for all other scenes. */
export function release(camera: PerspectiveCamera, chapter: string) {
  if (owner !== chapter) return
  owner = null
  camera.position.set(0, 0, 10)
  camera.rotation.set(0, 0, 0)
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
}
