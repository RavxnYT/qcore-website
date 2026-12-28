'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import {
  AdditiveBlending,
  Color,
  type Group,
  MathUtils,
  type PerspectiveCamera,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { testMode } from '@/lib/test-mode'
import { scrollState } from '@/motion/scroll-state'
import { deskFragment, wallFragment } from '../shaders/desk'
import { worldVertex } from '../shaders/s02-screen'
import { ledFragment, ledVertex } from '../shaders/s07-led'
import { gateFragment, gateGlowFragment, gateVertex, wallpaperFragment } from '../shaders/wallpaper'
import { coversView, pick, shared } from '../uniforms'
import { markTexture } from './cards/mark-texture'
import { middleOf, own, release, slide } from './desk/camera'
import { type DeskLamps, DeskRoom } from './desk/DeskRoom'
import { deskCamera, SCREEN, smoothstep } from './desk/path'
import { gateGeometry, ringGeometry } from './exit/gate'
import { alongAt, BEHIND, GATE, openAt, slideAt, startDistance } from './exit/path'
import { EYE } from './lounge/plan'
import { DEPTH } from './mark-geometry'
import { useOwned } from './parts'
import { Sign } from './Sign'
import type { SceneProps } from './types'

/** Back of the sign, in units of its height. The wall with the opening stands there. */
const BACK = DEPTH + 0.018
/** Lines of light inside the opening, one behind the other. */
const RINGS = [0.045, 0.095, 0.145]

const forward = new Vector3()
const up = new Vector3()
const right = new Vector3()
const target = new Vector3()

/** C11: a giant Q in front of the desk of the first chapter. The camera flies through its opening (F16). */
export default function ExitScene({ progress }: SceneProps) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const root = useRef<Group>(null)
  const desk = useRef<Group>(null)
  const gate = useRef<Group>(null)
  const lamps = useRef<DeskLamps>(null)
  const [values] = useState(() => ({
    uPower: { value: 1 },
    uRings: { value: 1 },
    uOpen: { value: 0 },
  }))
  const [materials] = useState(() => {
    const led = pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme')
    const picture = { uMark: { value: markTexture() }, uBrand: { value: new Color(BRAND_GREEN) } }
    const on = { value: 1 }
    return {
      screen: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: wallpaperFragment,
        uniforms: { ...led, ...picture },
      }),
      wall: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: wallFragment,
        uniforms: { ...led, ...pick('uBackground'), uOn: on },
      }),
      top: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: deskFragment,
        defines: { EXIT: 1 },
        uniforms: {
          ...led,
          ...picture,
          ...pick('uBackground'),
          uPicture: { value: null },
          // The wallpaper has the shape of the monitor, not of the window.
          uResolution: { value: new Vector2(SCREEN.width, SCREEN.height) },
          uShape: { value: SCREEN.width / SCREEN.height },
          uOn: on,
          uFloating: { value: 0 },
          uLogoAt: { value: new Vector3() },
          uLogoSize: { value: 0.5 },
        },
      }),
    }
  })
  const [gates] = useState(() => {
    const led = pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme')
    const opening = { uOpen: values.uOpen, uEye: { value: new Vector2(0, EYE) } }
    return {
      wall: new ShaderMaterial({
        vertexShader: gateVertex,
        fragmentShader: gateFragment,
        uniforms: opening,
        colorWrite: false,
        side: 2,
      }),
      glow: new ShaderMaterial({
        vertexShader: gateVertex,
        fragmentShader: gateGlowFragment,
        uniforms: { ...led, ...opening, uPower: values.uPower },
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
      ring: new ShaderMaterial({
        vertexShader: ledVertex,
        fragmentShader: ledFragment,
        uniforms: { ...led, uPower: values.uRings },
        side: 2,
      }),
    }
  })
  useEffect(
    () => () => [...Object.values(materials), ...Object.values(gates)].forEach((one) => one.dispose()),
    [materials, gates],
  )
  const wall = useOwned(gateGeometry)
  const ring = useOwned(ringGeometry)
  useEffect(
    () => () => {
      coversView.delete('c11')
      release(camera, 'c11')
    },
    [camera],
  )

  useFrame(() => {
    if (!root.current || !desk.current || !gate.current) return
    const span = scrollState.chapters.find(({ id }) => id === 'c11')
    const { y, viewport, anchors } = scrollState
    const { width, height } = viewport
    const [sign, monitor] = [anchors['exit-mark'], anchors['exit-desk']]
    const before = span ? MathUtils.clamp((span.start - y) / height, 0, 1) : 1
    root.current.visible = !!span?.pinned && !!sign?.fixed && !!monitor && before < 1
    if (!root.current.visible || !span || !sign || !monitor) {
      coversView.delete('c11')
      return release(camera, 'c11')
    }
    own('c11')
    const p = progress()
    const start = startDistance(sign.height / height)
    const along = alongAt(p, start)

    // The camera stops exactly where the page began, and comes straight from behind.
    const { position, target: at } = deskCamera(0, width / height)
    camera.position.set(...position)
    camera.up.set(0, 1, 0)
    camera.lookAt(target.set(...at))
    forward.set(0, 0, -1).applyQuaternion(camera.quaternion)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    right.set(1, 0, 0).applyQuaternion(camera.quaternion)

    // The sign stands on that line and looks at the visitor. While it comes in, it turns around.
    const turned = before ** 1.4
    gate.current.position.copy(camera.position).addScaledVector(forward, -BEHIND)
    gate.current.position.addScaledVector(up, -EYE * GATE.height)
    gate.current.quaternion.copy(camera.quaternion)
    gate.current.rotateY(-1.9 * turned)
    gate.current.scale.set(GATE.height, GATE.height, GATE.height * GATE.thick)

    camera.position.addScaledVector(forward, along - BEHIND)
    // The pointer moves the head a little, as long as there is room around it.
    const free = testMode().freeze ? 0 : 1 - smoothstep(-start * 0.8, -start * 0.25, along)
    camera.position.addScaledVector(right, shared.uPointer.value.x * 0.28 * free)
    camera.position.addScaledVector(up, shared.uPointer.value.y * 0.16 * free)
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
    const { x, y: rise } = slideAt(along, start, middleOf(sign), middleOf(monitor))
    // The picture comes in from below and leaves with the page.
    slide(camera, x, rise - 2 * before + (2 * Math.max(0, y - span.end)) / height)

    const open = openAt(p)
    values.uOpen.value = open
    // Close up its face would fill the screen with bright green. It gets darker, and the lines inside lead the way.
    const near = smoothstep(-start * 0.85, -start * 0.2, along)
    values.uPower.value = (0.25 + 0.75 * (1 - before)) * MathUtils.lerp(1, 0.16, near)
    values.uRings.value = 0.35 + 1.1 * smoothstep(0.1, 0.4, p)
    gate.current.visible = along < BACK * GATE.height * GATE.thick + 0.05
    desk.current.visible = open > 0
    // Behind the opening the wall of the room fills the view, and the page background is not needed.
    if (gate.current.visible) coversView.delete('c11')
    else coversView.add('c11')
    lamps.current?.light(1, 0)
  })

  return (
    <group ref={root} visible={false}>
      <group ref={gate}>
        <mesh
          geometry={wall}
          material={gates.wall}
          position-z={-BACK}
          renderOrder={-50}
          frustumCulled={false}
        />
        <mesh geometry={wall} material={gates.glow} position-z={-BACK + 0.004} frustumCulled={false} />
        <Sign power={values.uPower} halo={false} />
        {RINGS.map((z) => (
          <mesh key={z} geometry={ring} material={gates.ring} position-z={-z} />
        ))}
      </group>
      <group ref={desk}>
        <DeskRoom {...materials} lamps={lamps} />
      </group>
    </group>
  )
}
