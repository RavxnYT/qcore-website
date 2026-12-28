import {
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { rippleFragment, rippleVertex } from '../../shaders/s05-liquid'
import { stopWarmUp, warmUp } from '../../warm-up'

const LONG_SIDE = 128
const STEP = 1 / 60
/** Seconds after the last drop in which waves can still be seen. */
const LASTS = 4

/** One small water surface. It belongs to the card under the pointer and costs nothing when nobody touches it. */
export class Ripple {
  readonly cell = new Vector2(1 / LONG_SIDE, 1 / LONG_SIDE)
  private readonly create = () =>
    new WebGLRenderTarget(LONG_SIDE, LONG_SIDE, {
      type: HalfFloatType,
      depthBuffer: false,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
    })
  private targets: [WebGLRenderTarget, WebGLRenderTarget] = [this.create(), this.create()]
  private readonly material = new ShaderMaterial({
    vertexShader: rippleVertex,
    fragmentShader: rippleFragment,
    uniforms: {
      uPast: { value: this.targets[0].texture },
      uCell: { value: this.cell },
      uShape: { value: new Vector2(1, 1) },
      uDrop: { value: new Vector3() },
      uKeep: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
  })
  private readonly geometry = new PlaneGeometry(2, 2)
  private readonly scene = new Scene()
  private readonly camera = new Camera()
  private waiting = 0
  private left = 0
  private used = false

  constructor(gl: WebGLRenderer) {
    const mesh = new Mesh(this.geometry, this.material)
    mesh.frustumCulled = false
    this.scene.add(mesh)
    // Never the picture that uPast reads: a picture cannot be read and drawn at the same time (BUG-036).
    void warmUp(gl, this.scene, this.camera, this.targets[1])
  }

  get texture() {
    return this.targets[0].texture
  }
  get active() {
    return this.left > 0
  }

  /** Cells are square, so waves stay round on wide and on tall cards. */
  resize(aspect: number) {
    const width = Math.round(LONG_SIDE * Math.min(1, aspect))
    const height = Math.round(LONG_SIDE / Math.max(1, aspect))
    if (this.targets[0].width === width && this.targets[0].height === height) return
    this.targets.forEach((target) => target.setSize(width, height))
    this.cell.set(1 / width, 1 / height)
    this.material.uniforms.uShape!.value.set(width / LONG_SIDE, height / LONG_SIDE)
    this.left = 0
  }

  drop(u: number, v: number, strength: number) {
    this.material.uniforms.uDrop!.value.set(u, v, strength)
    this.left = LASTS
  }

  clear(gl: WebGLRenderer) {
    this.left = 0
    this.material.uniforms.uKeep!.value = 0
    this.step(gl)
    this.step(gl)
    this.material.uniforms.uKeep!.value = 1
  }

  /** Moves the water in equal steps, so it looks the same at 30 and at 144 frames per second. */
  update(gl: WebGLRenderer, delta: number) {
    if (!this.active) return
    this.left -= delta
    this.waiting = Math.min(this.waiting + delta, STEP * 3)
    for (; this.waiting >= STEP; this.waiting -= STEP) this.step(gl)
  }

  private step(gl: WebGLRenderer) {
    // The two pictures change places now, and a real step prepares everything anyway.
    if (!this.used) stopWarmUp(this.scene)
    this.used = true
    const before = gl.getRenderTarget()
    this.material.uniforms.uPast!.value = this.targets[0].texture
    gl.setRenderTarget(this.targets[1])
    gl.render(this.scene, this.camera)
    gl.setRenderTarget(before)
    this.targets.reverse()
    this.material.uniforms.uDrop!.value.z = 0
  }

  dispose() {
    stopWarmUp(this.scene)
    this.targets.forEach((target) => target.dispose())
    this.material.dispose()
    this.geometry.dispose()
  }
}
