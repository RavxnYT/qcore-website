import {
  type Camera,
  HalfFloatType,
  type Light,
  type Mesh,
  type Object3D,
  type Scene,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three'

/** An object on this layer is drawn for preparation only. */
const PREPARE = 31
/** Drawings that wait for a free moment, one per object. FrameDriver does one in each frame. */
const waiting: Array<{ owner: object; draw: () => void }> = []
export const isPreparing = () => waiting.length > 0
export function prepareNext(count = 1) {
  for (let i = 0; i < count; i++) waiting.shift()?.draw()
}

/**
 * Call when a scene is thrown away. Drawing something after that would put it back into the graphics memory, and
 * nobody would ever remove it again.
 */
export function stopWarmUp(scene: Object3D) {
  gone.add(scene)
  for (let i = waiting.length - 1; i >= 0; i--) if (waiting[i]!.owner === scene) waiting.splice(i, 1)
  for (const task of running) if (task.scene === scene) running.delete(task)
}
const gone = new WeakSet<Object3D>()

const isLight = (object: Object3D): object is Light => 'isLight' in object
const isScene = (object: Object3D): object is Scene => 'isScene' in object
const isDrawn = (object: Object3D): object is Mesh => 'material' in object && 'geometry' in object

/** A small picture of the same kind as the real ones. The graphics driver prepares for exactly this kind. */
export const smallPicture = (samples: number) =>
  new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples, resolveDepthBuffer: false })

/**
 * Prepares everything in a scene before it is seen, also hidden rooms. First all programs are built in the
 * background, then every object is drawn once, very small, one per frame. Without it the graphics driver does all
 * of this in the frame in which an object first appears, and the page stutters.
 *
 * `target` must be of the same kind as the real one (a picture or the screen), because three.js and the driver
 * build different programs for both. The promise ends when everything is ready.
 *
 * `chapters`: every child of the scene is a chapter that is drawn without the others. The number of lamps is part of
 * a program, so each chapter has to be prepared with its own lamps only.
 *
 * `onBuilt` is called when the programs exist, before anything was drawn.
 */
export async function warmUp(
  gl: WebGLRenderer,
  scene: Object3D,
  camera: Camera,
  target: WebGLRenderTarget | null,
  { chapters = false, onBuilt = () => {} } = {},
) {
  const task = { scene }
  running.add(task)
  await prepare(gl, scene, camera, target, { chapters, onBuilt })
  running.delete(task)
}
/** Preparations that have not ended yet, also while they wait for the graphics driver. */
const running = new Set<{ scene: Object3D }>()
export const isWarmingUp = () => running.size > 0

async function prepare(
  gl: WebGLRenderer,
  scene: Object3D,
  camera: Camera,
  target: WebGLRenderTarget | null,
  { chapters, onBuilt }: { chapters: boolean; onBuilt: () => void },
) {
  const isNew = (group: Object3D) => {
    let result = false
    group.traverse((object) => (result ||= isDrawn(object) && !prepared.has(object)))
    return result
  }
  await Promise.all(
    (chapters ? scene.children.filter(isNew) : [scene]).map((group) =>
      withEverythingVisible(scene, group, () => {
        const before = gl.getRenderTarget()
        gl.setRenderTarget(target)
        const ready = gl.compileAsync(group, camera, isScene(scene) ? scene : null)
        gl.setRenderTarget(before)
        return ready
      }),
    ),
  )
  onBuilt()
  // Single objects belong to a scene that prepares them itself.
  if (!isScene(scene) || gone.has(scene)) return
  const objects: Mesh[] = []
  scene.traverse((object) => {
    if (isDrawn(object) && !prepared.has(object)) objects.push(object)
  })
  if (!objects.length) return
  await new Promise<void>((done) => {
    objects.forEach((object, i) => {
      prepared.add(object)
      waiting.push({
        owner: scene,
        draw: () => {
          drawSmall(gl, scene, camera, target, object, chapters)
          if (i === objects.length - 1) done()
        },
      })
    })
  })
}
const prepared = new WeakSet<Object3D>()

/**
 * Shows all of a group and nothing else of the scene while something is prepared. Hidden lamps would not be counted,
 * and a different number of lamps means different programs.
 */
function withEverythingVisible<T>(scene: Object3D, group: Object3D, action: () => T) {
  const changed: Object3D[] = []
  const set = (object: Object3D, visible: boolean) => {
    if (object.visible === visible) return
    object.visible = visible
    changed.push(object)
  }
  if (group !== scene) scene.children.forEach((child) => child !== group && set(child, false))
  group.traverse((object) => set(object, true))
  const result = action()
  changed.forEach((object) => (object.visible = !object.visible))
  return result
}

const viewport = new Vector4()
function drawSmall(
  gl: WebGLRenderer,
  scene: Object3D,
  camera: Camera,
  target: WebGLRenderTarget | null,
  object: Mesh,
  chapters: boolean,
) {
  // The scene may have been removed while this was waiting.
  let root: Object3D = object
  let group: Object3D = scene
  while (root.parent) {
    if (chapters && root.parent === scene) group = root
    root = root.parent
  }
  if (root !== scene) return
  const [before, clears, culled] = [gl.getRenderTarget(), gl.autoClear, object.frustumCulled]
  const cameraLayers = camera.layers.mask
  const lights: Light[] = []
  scene.traverse((item) => {
    if (isLight(item)) lights.push(item)
  })
  withEverythingVisible(scene, group, () => {
    lights.forEach((light) => light.layers.enable(PREPARE))
    object.layers.enable(PREPARE)
    camera.layers.set(PREPARE)
    object.frustumCulled = false
    gl.autoClear = false
    gl.setRenderTarget(target)
    // On the screen it uses one corner, which the real picture of this frame covers right after.
    gl.getViewport(viewport)
    if (!target) gl.setViewport(0, 0, 1, 1)
    gl.render(scene, camera)
    if (!target) gl.setViewport(viewport)
    gl.setRenderTarget(before)
    gl.autoClear = clears
    object.frustumCulled = culled
    camera.layers.mask = cameraLayers
    object.layers.disable(PREPARE)
    lights.forEach((light) => light.layers.disable(PREPARE))
  })
}
