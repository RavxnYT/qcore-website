import { Group, LineSegments, type Material, Mesh, PlaneGeometry, Quaternion, Vector3 } from 'three'
import { matrixOf } from './assembly'
import { frameGeometry, frontGeometry, glassGeometry, hologramGeometry } from './case-parts'
import { boardGeometry, coolerGeometry, cpuGeometry, ramGeometry, ssdGeometry } from './core-parts'
import { floorMaterial, glassMaterial, hologramMaterial, partMaterial, rigUniforms } from './materials'
import { gpuGeometry, psuGeometry } from './power-parts'
import { Stock } from '../stock'
import { RIG, type rigStage } from './stage'
import { apartOf, lineOf, RIG_PARTS, type RigPartId, rigAt } from './timeline'

export const rigStock = new Stock<RigPartId | 'frame' | 'glass' | 'hologram'>({
  case: frontGeometry,
  board: boardGeometry,
  cpu: cpuGeometry,
  cooler: coolerGeometry,
  gpu: gpuGeometry,
  ram: ramGeometry,
  ssd: ssdGeometry,
  psu: psuGeometry,
  frame: frameGeometry,
  glass: glassGeometry,
  hologram: hologramGeometry,
})
const target = new Vector3()
const home = new Vector3()
const back = new Quaternion()
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The PC as one group of about a dozen objects. All movement is a pure function of the scroll progress. */
export function createRig() {
  const uniforms = rigUniforms()
  const group = new Group()
  const add = <T extends Mesh | LineSegments>(object: T, order = 0) => {
    object.frustumCulled = false
    object.renderOrder = order
    group.add(object)
    return object
  }
  const parts = RIG_PARTS.map((id) => {
    const material = partMaterial(uniforms, matrixOf(RIG[id].home))
    return { id, material, mesh: add(new Mesh(rigStock.get(id), material)) }
  })
  const frame = add(new Mesh(rigStock.get('frame'), partMaterial(uniforms, matrixOf({}), { shell: true })))
  const glass = add(new Mesh(rigStock.get('glass'), glassMaterial(uniforms)), 12)
  const hologram = add(new LineSegments(rigStock.get('hologram'), hologramMaterial(uniforms)), 11)
  const floor = add(new Mesh(new PlaneGeometry(2.9, 2.9), floorMaterial(uniforms)), 5)
  floor.position.y = -0.526
  floor.rotation.x = -Math.PI / 2

  /** `unit` is the height of the view in the 3D world. */
  function pose(progress: number, stage: ReturnType<typeof rigStage>, unit: number) {
    const at = rigAt(progress)
    group.scale.setScalar(stage.size * unit)
    group.rotation.set(0.16, at.turn, 0)
    group.updateMatrixWorld()
    back.copy(group.quaternion).invert()

    parts.forEach(({ id, mesh, material }, i) => {
      const { home: rest, wide, tall } = RIG[id]
      const t = apartOf(id, progress)
      // The place on the screen, translated into the turned space of the PC.
      target
        .set(
          mix(wide.at[0], tall.at[0], stage.tall) * stage.roomX,
          mix(wide.at[1], tall.at[1], stage.tall) * stage.roomY,
          mix(wide.at[2], tall.at[2], stage.tall) * stage.size,
        )
        .divideScalar(stage.size)
        .applyQuaternion(back)
      mesh.position.copy(home.set(...rest.at)).lerp(target, t)
      const turn = (axis: 0 | 1 | 2) =>
        mix(rest.turn[axis], mix(wide.turn[axis], tall.turn[axis], stage.tall), t)
      mesh.rotation.set(turn(0), turn(1), turn(2))
      mesh.scale.setScalar(mix(1, mix(wide.grow, tall.grow, stage.tall), t))
      material.uniforms.uApart!.value = Math.min(1, t * 2.5)
      material.uniforms.uTouched!.value = lineOf(i, parts.length, progress) ** 3
    })

    uniforms.uPower.value = at.power
    uniforms.uStudio.value = at.studio
    uniforms.uScanAt.value = 0.6 - at.scan * 1.2
    uniforms.uScanOn.value = Math.min(1, at.scan * 14, (1 - at.scan) * 14)
    frame.visible = at.scan < 1
    hologram.visible = at.scan > 0
    hologram.material.uniforms.uFade!.value = 0.34 - 0.16 * at.open
    glass.visible = at.glass < 1
    glass.position.set(-0.12 * at.glass, 0, 0.236 + 0.45 * at.glass)
    glass.material.uniforms.uFade!.value = 1 - at.glass
    floor.visible = at.open < 1
    floor.material.uniforms.uFade!.value = 1 - at.open
  }

  /** The point that the line of a name touches, in the 3D world. */
  const anchor = (index: number, tall: number, result: Vector3) => {
    const { id, mesh } = parts[index]!
    const place = (tall > 0.5 && RIG[id].tall.anchor) || RIG[id].anchor
    return mesh.localToWorld(result.set(...place))
  }

  function dispose() {
    for (const object of [frame, glass, hologram, floor, ...parts.map(({ mesh }) => mesh)]) {
      object.geometry.dispose()
      ;(object.material as Material).dispose()
    }
  }
  return { group, uniforms, pose, anchor, dispose }
}
