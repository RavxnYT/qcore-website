'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import {
  type DirectionalLight,
  type Group,
  MathUtils,
  PerspectiveCamera,
  type PointLight,
  ShaderMaterial,
  Vector3,
} from 'three'
import { scrollState } from '@/motion/scroll-state'
import { deskFragment, wallFragment } from '../shaders/desk'
import { screenFragment, worldVertex } from '../shaders/s02-screen'
import { coversView, pick, shared } from '../uniforms'
import { EightBall, Keyboard, Monitor, MouseAndPad, Tower } from './desk/DeskObjects'
import { LogoParticles } from './desk/LogoParticles'
import { deskCamera, pictureFit, pull, SCREEN, screenOn, SWITCH } from './desk/path'
import { loungePicture } from './lounge/picture'
import type { SceneProps } from './types'

const look = new Vector3()
/** Height of the symbol inside its page box, see the viewBox in Hero.tsx. */
const FILL = 802.9 / 819
/** How far in front of the monitor the logo floats, seen from the first camera position. */
const IN_FRONT = 0.46

/** Moves the camera of the canvas for the desk, and puts it back for all other scenes. */
function aim(camera: PerspectiveCamera, progress: number) {
  const { width, height } = scrollState.viewport
  const aspect = width / height
  const { position, target, shift } = deskCamera(progress, aspect)
  camera.position.set(...position)
  camera.up.set(0, 1, 0)
  camera.lookAt(look.set(...target))
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
  // Slides the picture sideways without turning the camera, so the monitor sits behind the logo box of the page.
  const box = scrollState.anchors['hero-mark']
  if (box) {
    camera.projectionMatrix.elements[8] = -(((box.x + box.width / 2) / width) * 2 - 1) * shift
    camera.projectionMatrix.elements[9] = -(1 - ((box.y + box.height / 2) / height) * 2) * shift
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
}
function release(camera: PerspectiveCamera) {
  camera.position.set(0, 0, 10)
  camera.rotation.set(0, 0, 0)
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
}

/** C1: the desk. The logo is pulled into the monitor, the monitor wakes up, and the camera flies through it. */
export default function MonitorScene({ progress, quality }: SceneProps) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const desk = useRef<Group>(null)
  const screenLight = useRef<PointLight>(null)
  const logoLight = useRef<PointLight>(null)
  const lamp = useRef<PointLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const [place] = useState(() => ({ position: new Vector3(0, 0.4, 0.3), size: 0.5, turn: 0, tilt: 0 }))

  const [materials] = useState(() => {
    const led = pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme')
    const on = { value: 0 }
    const shape = { value: SCREEN.width / SCREEN.height }
    return {
      screen: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: screenFragment,
        uniforms: {
          ...led,
          ...pick('uResolution', 'uPixelRatio'),
          uPicture: loungePicture,
          uOn: on,
          uFit: { value: 0 },
          uShape: shape,
        },
      }),
      wall: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: wallFragment,
        uniforms: { ...led, ...pick('uBackground'), uOn: on },
      }),
      top: new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: deskFragment,
        uniforms: {
          ...led,
          ...pick('uBackground', 'uResolution'),
          uPicture: loungePicture,
          uOn: on,
          uShape: shape,
          uFloating: { value: 0 },
          uLogoAt: { value: place.position },
          uLogoSize: { value: 0.5 },
        },
      }),
    }
  })
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials])
  useEffect(
    () => () => {
      coversView.delete('c1')
      release(camera)
    },
    [camera],
  )

  useFrame(() => {
    const p = progress()
    const visible = p < SWITCH
    if (desk.current) desk.current.visible = visible
    if (!visible) {
      coversView.delete('c1')
      return release(camera)
    }
    coversView.add('c1')

    // The floating logo keeps one place in the room: where the page box is, seen from the first camera position.
    const { width, height } = scrollState.viewport
    const box = scrollState.anchors['hero-mark']
    aim(camera, 0)
    if (box) {
      const distance = deskCamera(0, width / height).distance - IN_FRONT
      look
        .set(((box.x + box.width / 2) / width) * 2 - 1, 1 - ((box.y + box.height / 2) / height) * 2, 0.5)
        .unproject(camera)
        .sub(camera.position)
      const forward = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion)
      place.position.copy(camera.position).addScaledVector(look, distance / look.dot(forward))
      place.size =
        ((box.height * FILL) / height) * 2 * distance * Math.tan(MathUtils.degToRad(camera.fov / 2))
      place.turn = camera.rotation.y
      place.tilt = camera.rotation.x
    }
    aim(camera, p)

    const [on, floating, day] = [screenOn(p), 1 - pull(p), shared.uTheme.value]
    materials.screen.uniforms.uOn!.value = on
    materials.screen.uniforms.uFit!.value = pictureFit(p)
    materials.top.uniforms.uFloating!.value = floating
    materials.top.uniforms.uLogoSize!.value = place.size
    if (screenLight.current) {
      screenLight.current.color.copy(shared.uAccent.value)
      screenLight.current.intensity = (0.04 + on * 0.16) * (1 - day * 0.8)
    }
    if (logoLight.current) {
      logoLight.current.position.copy(place.position)
      logoLight.current.color.copy(shared.uAccent.value)
      logoLight.current.intensity = floating * 0.2 * (1 - day)
    }
    if (lamp.current) lamp.current.intensity = 0.75 * (1 - day * 0.7)
    if (sun.current) sun.current.intensity = day * 1.7
  })

  return (
    <group ref={desk} visible={false}>
      <pointLight ref={screenLight} position={[0, 0.4, 0.12]} distance={2.5} decay={1.6} />
      <pointLight ref={logoLight} distance={2} decay={1.6} />
      <pointLight ref={lamp} position={[0.86, 0.42, 0.36]} color="#ffb14a" distance={1.6} decay={1.8} />
      <directionalLight ref={sun} position={[-1.6, 2.4, 1.8]} color="#fbfdff" />

      <mesh material={materials.wall} position={[0, 0.7, -0.5]}>
        <planeGeometry args={[14, 8]} />
      </mesh>
      <mesh material={materials.top} position={[0.05, 0, -0.03]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[7, 0.9]} />
      </mesh>
      <mesh position={[0.05, -0.021, 0.4]}>
        <boxGeometry args={[7, 0.04, 0.04]} />
        <meshStandardMaterial color="#0c100d" roughness={0.5} />
      </mesh>

      <Monitor>
        <mesh material={materials.screen}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        </mesh>
      </Monitor>
      <Keyboard />
      <MouseAndPad />
      <Tower />
      <EightBall />
      <LogoParticles quality={quality} place={place} />
    </group>
  )
}
