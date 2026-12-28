import { BufferAttribute, Path, ShapeGeometry } from 'three'
import { ledGeometry, offsetOutline, type Point, toShape } from '../mark-geometry'

/** Height of the logo in the units of logo-paths.ts. */
const HEIGHT = 802.9
/** The opening of the Q, between its upper ring and the slanted bar. Units of the sign height, from its middle. */
export const OPENING: Point[] = (
  [
    [0, 259.4],
    [-211, 129.5],
    [-211, -50],
    [0, 70.5],
    [211, -52.3],
    [211, 129.5],
  ] as const
).map(([x, y]) => [x / HEIGHT, y / HEIGHT])

/** A wall with that opening. `edge` marks the corners of the opening, which the shader can move together. */
export function gateGeometry() {
  const [w, h] = [7, 5]
  const shape = toShape([
    [-w, -h],
    [w, -h],
    [w, h],
    [-w, h],
  ])
  const hole = new Path()
  // A little wider than the opening, hidden behind the back edge of the sign.
  offsetOutline(OPENING, 0.012).forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y)))
  hole.closePath()
  shape.holes.push(hole)
  const geometry = new ShapeGeometry(shape)
  const position = geometry.getAttribute('position')
  const edge = Float32Array.from({ length: position.count }, (_, i) =>
    Math.abs(position.getX(i)) < 1 ? 1 : 0,
  )
  geometry.setAttribute('edge', new BufferAttribute(edge, 1))
  return geometry
}
/** A thin line of light along the inside of the opening. */
export const ringGeometry = () => ledGeometry(-0.016, 0.007, OPENING)
