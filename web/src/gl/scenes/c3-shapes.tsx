'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  MathUtils,
  Matrix3,
  Matrix4,
  type Mesh,
  NormalBlending,
  type PerspectiveCamera,
  ShaderMaterial,
  Vector3,
} from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { testMode } from '@/lib/test-mode'
import { type Anchor, scrollState } from '@/motion/scroll-state'
import { PARTICLES } from '../quality'
import { haloVertex } from '../shaders/mark'
import {
  ballCoreFragment,
  ballCoreVertex,
  shapesFragment,
  shapesLightFragment,
  shapesVertex,
} from '../shaders/s06-shapes'
import { coversView, pick, shared } from '../uniforms'
import { useOwned } from './parts'
import { shapeParticles } from './shapes/points'
import { shapesAt } from './shapes/timeline'
import type { SceneProps } from './types'

const turned = new Matrix4()
const LED_VALUES = ['uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'] as const

/**
 * The place for the shapes ends above the highest text of the chapter. Shapes with a shorter text below them stand a
 * little lower, so that each one is in the middle between the header and its own text. In pixels.
 */
function besideText(box: Anchor, { toBall, toCrosshair }: { toBall: number; toCrosshair: number }) {
  const [q, ball, crosshair] = [0, 1, 2].map((i) => scrollState.anchors[`c3-text-${i}`]?.y ?? 0)
  const highest = Math.min(q!, ball!, crosshair!)
  // Beside each other on wide screens. Texts are measured as if the address bar were there, and so is `base`.
  if (highest < (box.base ?? box.y) + box.height) return 0
  return (MathUtils.lerp(MathUtils.lerp(q!, ball!, toBall), crosshair!, toCrosshair) - highest) / 2
}

/** C3: Q, billiard ball, crosshair. One cloud of particles, three shapes. */
export default function ShapesScene({ progress, quality }: SceneProps) {
  const group = useRef<Group>(null)
  const count = PARTICLES[quality]
  const geometry = useMemo(() => {
    const shapes = shapeParticles(count)
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(shapes.mark, 3))
    result.setAttribute('ball', new BufferAttribute(shapes.ball, 3))
    result.setAttribute('crosshair', new BufferAttribute(shapes.crosshair, 3))
    result.setAttribute('random', new BufferAttribute(shapes.random, 4))
    result.setAttribute('paint', new BufferAttribute(shapes.paint, 1))
    return result
  }, [count])
  useOwned(() => geometry)

  const material = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: shapesVertex,
        fragmentShader: shapesFragment,
        uniforms: {
          ...pick(...LED_VALUES),
          uGather: { value: 0 },
          uToBall: { value: 0 },
          uToCrosshair: { value: 0 },
          uRoll: { value: 0 },
          uSize: { value: 0.01 },
          uHeight: { value: 1 },
          uPushOn: { value: 0 },
          uStrength: { value: 0.86 },
          uBrand: { value: new Color(BRAND_GREEN) },
          uInk: { value: new Color('#0b1a0e') },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
  )
  const light = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: haloVertex,
        fragmentShader: shapesLightFragment,
        uniforms: { ...pick(...LED_VALUES), uBall: { value: 0 }, uCross: { value: 0 } },
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
  )

  const core = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: ballCoreVertex,
        fragmentShader: ballCoreFragment,
        uniforms: {
          ...pick(...LED_VALUES),
          uBall: { value: 0 },
          uRoll: { value: 0 },
          uInk: { value: new Color('#0b1a0e') },
          uEye: { value: new Vector3(0, 0, 1) },
          uTurn: { value: new Matrix3() },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
  )
  const coreMesh = useRef<Mesh>(null)

  useFrame(({ gl, camera }) => {
    const target = group.current
    const box = scrollState.anchors['c3-shape']
    const span = scrollState.chapters.find(({ id }) => id === 'c3')
    if (!target || !box || !span) return
    const { width, height } = scrollState.viewport
    // Runs from the moment the chapter enters at the bottom until it is pinned.
    const entry = MathUtils.clamp((scrollState.y + height - span.top) / height, 0, 1)
    const leaving = MathUtils.clamp((scrollState.y - span.end) / height, 0, 1)
    target.visible = entry > 0 && leaving < 1 && !coversView.has('c2')
    if (!target.visible) return

    const at = shapesAt(entry, progress())
    const fov = (camera as PerspectiveCamera).fov
    const unit = (2 * Math.tan(MathUtils.degToRad(fov) / 2) * camera.position.z) / height
    // While the page scrolls in, the shapes already hang in their place and only gather.
    const top = (box.fixed ? box.y - leaving * height : box.y - scrollState.y) + besideText(box, at)
    const size = box.height * unit
    // On wide screens each shape steps aside for its text: the ball to the right, the crosshair to the left.
    const aside = width >= 1024 ? width * 0.065 * (at.toBall - 2 * at.toCrosshair) : 0
    target.position.set(
      (box.x + box.width / 2 - width / 2 + aside) * unit,
      (height / 2 - (top + box.height / 2)) * unit,
      0,
    )
    target.scale.setScalar(size)
    // The crosshair follows the pointer a little, the ball stays heavy.
    const turn = 0.34 - 0.2 * at.toBall + 0.22 * at.toCrosshair
    target.rotation.set(-shared.uPointer.value.y * turn * 0.7, shared.uPointer.value.x * turn, 0)
    target.position.x += shared.uPointer.value.x * at.toCrosshair * size * 0.05
    target.position.y += shared.uPointer.value.y * at.toCrosshair * size * 0.05

    const { uniforms } = material
    uniforms.uGather!.value = at.gather
    uniforms.uToBall!.value = at.toBall
    uniforms.uToCrosshair!.value = at.toCrosshair
    uniforms.uRoll!.value = at.roll
    uniforms.uSize!.value = size * (1.3 / Math.sqrt(count)) * (1 + shared.uTheme.value * 0.6)
    uniforms.uHeight!.value = (height * gl.getPixelRatio()) / (2 * Math.tan(MathUtils.degToRad(fov) / 2))
    uniforms.uPushOn!.value = scrollState.pointerSeen && !testMode().freeze ? 1 : 0
    // The ball needs covering particles, or its far side would shine through. The others add up like light.
    material.blending =
      shared.uTheme.value > 0.5 || (at.toBall > 0.5 && at.toCrosshair < 0.5)
        ? NormalBlending
        : AdditiveBlending
    light.uniforms.uBall!.value = at.toBall * (1 - at.toCrosshair)
    core.uniforms.uBall!.value = light.uniforms.uBall!.value
    if (coreMesh.current) {
      coreMesh.current.visible = core.uniforms.uBall!.value > 0.72
      // The square always faces the visitor. Only what is printed on the ball leans with it.
      coreMesh.current.quaternion.copy(target.quaternion).invert()
      core.uniforms.uRoll!.value = at.roll
      core.uniforms.uEye!.value.copy(camera.position).sub(target.position).divideScalar(size)
      core.uniforms.uTurn!.value.setFromMatrix4(
        turned.makeRotationFromQuaternion(coreMesh.current.quaternion),
      )
    }
    light.uniforms.uCross!.value = at.toCrosshair
  })

  return (
    <group ref={group} visible={false}>
      <mesh material={light} scale={2.1} renderOrder={10}>
        <planeGeometry />
      </mesh>
      <mesh ref={coreMesh} material={core} renderOrder={15} visible={false}>
        <planeGeometry />
      </mesh>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={20} />
    </group>
  )
}
