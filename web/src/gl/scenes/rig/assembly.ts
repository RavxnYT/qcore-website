import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Matrix4,
  Object3D,
  Path,
  RingGeometry,
  Shape,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { toShape, type Point } from '../mark-geometry'

/** Surfaces of the PC. Their colours are in shaders/s09-rig.ts, in the same order. */
export const TONES = [
  'shell',
  'inner',
  'metal',
  'board',
  'plastic',
  'gold',
  'rubber',
  'chip',
  'print',
  'blade',
  'fins',
  'led',
  'mark',
] as const
export type Tone = (typeof TONES)[number]
export type Place = { at?: readonly [number, number, number]; turn?: readonly [number, number, number] }
type Along = (x: number, y: number, z: number) => number

const helper = new Object3D()
export const matrixOf = ({ at = [0, 0, 0], turn = [0, 0, 0] }: Place) => {
  helper.position.set(...at)
  helper.rotation.set(...turn)
  helper.updateMatrix()
  return helper.matrix.clone()
}

/**
 * One part of the PC: many small shapes merged into a single geometry, so that it is drawn in one step. The shader
 * learns from `tone` what a surface is made of, and from `spin` which fan it belongs to.
 */
export class Assembly {
  private readonly position: number[] = []
  private readonly normal: number[] = []
  private readonly tone: number[] = []
  /** 0 to 1 along a light strip, for the RGB modes. */
  private readonly along: number[] = []
  /** Centre of the fan and its axis: 0 none, 1 x, 2 y, 3 z. */
  private readonly spin: number[] = []
  private readonly index: number[] = []

  add(tone: Tone, geometry: BufferGeometry, place: Place = {}, along: Along = () => 0, spin?: number[]) {
    const start = this.position.length / 3
    const own = geometry.getAttribute('position')
    const value = Math.max(0, TONES.indexOf(tone))
    for (let i = 0; i < own.count; i++) this.along.push(along(own.getX(i), own.getY(i), own.getZ(i)))
    geometry.applyMatrix4(matrixOf(place))
    this.position.push(...(own.array as Float32Array))
    this.normal.push(...(geometry.getAttribute('normal').array as Float32Array))
    for (let i = 0; i < own.count; i++) {
      this.tone.push(value)
      this.spin.push(...(spin ?? [0, 0, 0, 0]))
    }
    const { index } = geometry
    for (let i = 0; i < (index?.count ?? own.count); i++) this.index.push(start + (index ? index.getX(i) : i))
    geometry.dispose()
    return this
  }

  /** A block with sharp edges. */
  box(tone: Tone, size: readonly [number, number, number], place?: Place, along?: Along) {
    return this.add(tone, new BoxGeometry(...size), place, along)
  }
  /** A block with soft edges, which catch the light. */
  block(tone: Tone, size: readonly [number, number, number], radius: number, place?: Place) {
    return this.add(tone, new RoundedBoxGeometry(...size, 1, radius), place)
  }
  /** A flat piece with any outline, its front side at z = depth / 2. */
  plate(
    tone: Tone,
    outline: Shape | Point[],
    depth: number,
    bevel: number,
    place?: Place,
    curveSegments = 24,
  ) {
    const shape = Array.isArray(outline) ? toShape(outline) : outline
    const geometry = new ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelOffset: -bevel,
      bevelSegments: 1,
      curveSegments,
    })
    geometry.translate(0, 0, bevel - depth / 2)
    return this.add(tone, geometry, place)
  }
  rod(tone: Tone, radius: number, length: number, place?: Place, segments = 16) {
    return this.add(tone, new CylinderGeometry(radius, radius, length, segments), place)
  }
  disc(tone: Tone, radius: number, place?: Place, segments = 24) {
    return this.add(tone, new CircleGeometry(radius, segments), place)
  }
  ring(tone: Tone, inner: number, outer: number, place?: Place, segments = 48) {
    return this.add(
      tone,
      new RingGeometry(inner, outer, segments),
      place,
      (x, y) => Math.atan2(y, x) / (Math.PI * 2) + 0.5,
    )
  }
  tube(tone: Tone, points: Array<readonly [number, number, number]>, radius: number, segments = 28) {
    const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
    return this.add(tone, new TubeGeometry(curve, segments, radius, 8))
  }

  /** The turning part of a fan. It looks along +z of its place. */
  rotor(radius: number, blades: number, place: Place) {
    const matrix = matrixOf(place)
    const centre = new Vector3().setFromMatrixPosition(matrix)
    const axis = new Vector3(0, 0, 1).transformDirection(matrix)
    const [x, y, z] = [Math.abs(axis.x), Math.abs(axis.y), Math.abs(axis.z)]
    const spin = [centre.x, centre.y, centre.z, x > 0.9 ? 1 : y > 0.9 ? 2 : z > 0.9 ? 3 : 0]
    for (let i = 0; i < blades; i++) {
      const at = helperMatrix(place, (i / blades) * Math.PI * 2)
      const blade = bladeGeometry(radius)
      blade.applyMatrix4(at)
      this.add('blade', blade, {}, () => i / blades, spin)
    }
    const hub = new CylinderGeometry(radius * 0.3, radius * 0.33, radius * 0.22, 20).rotateX(Math.PI / 2)
    hub.applyMatrix4(helperMatrix(place, 0))
    return this.add('plastic', hub, {}, undefined, spin)
  }

  build() {
    const geometry = new BufferGeometry()
    const set = (name: string, values: number[], size: number) =>
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), size))
    set('position', this.position, 3)
    set('normal', this.normal, 3)
    set('tone', this.tone, 1)
    set('along', this.along, 1)
    set('spin', this.spin, 4)
    geometry.setIndex(this.index)
    return geometry
  }
}

const turnZ = new Matrix4()
const helperMatrix = (place: Place, angle: number) => matrixOf(place).multiply(turnZ.makeRotationZ(angle))

/** One bent, twisted fan blade. */
function bladeGeometry(radius: number) {
  const rows = 4
  const position: number[] = []
  const index: number[] = []
  for (let row = 0; row <= rows; row++) {
    const t = row / rows
    const r = radius * (0.29 + 0.69 * t)
    const middle = t * t * 0.5
    const half = 0.29 + 0.07 * t
    for (const side of [-1, -0.2, 0.6, 1]) {
      const angle = middle + side * half
      position.push(
        Math.cos(angle) * r,
        Math.sin(angle) * r,
        (side - 0.2 * side * side) * radius * (0.13 - 0.05 * t),
      )
    }
  }
  for (let row = 0; row < rows; row++)
    for (let k = 0; k < 3; k++) {
      const a = row * 4 + k
      index.push(a, a + 4, a + 1, a + 1, a + 4, a + 5)
    }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** A rectangle with two opposite corners cut at the angle of the logo. */
export const cutPlate = (width: number, height: number, cut: number): Point[] => {
  const [x, y] = [width / 2, height / 2]
  return [
    [-x, -y],
    [x - cut * 0.58, -y],
    [x, -y + cut],
    [x, y],
    [-x + cut * 0.58, y],
    [-x, y - cut],
  ]
}
/** An outline with round holes, for example for fans. */
export const withHoles = (outline: Point[], holes: Array<readonly [number, number, number]>) => {
  const shape = toShape(outline)
  for (const [x, y, radius] of holes) shape.holes.push(new Path().absarc(x, y, radius, 0, Math.PI * 2, true))
  return shape
}
export const rectangle = (width: number, height: number): Point[] => {
  const [x, y] = [width / 2, height / 2]
  return [
    [-x, -y],
    [x, -y],
    [x, y],
    [-x, y],
  ]
}
/** A slanted bar like the light bars beside the sign. */
export const slant = (width: number, height: number, lean: number): Point[] => [
  [-width / 2 - lean / 2, -height / 2],
  [width / 2 - lean / 2, -height / 2],
  [width / 2 + lean / 2, height / 2],
  [-width / 2 + lean / 2, height / 2],
]
