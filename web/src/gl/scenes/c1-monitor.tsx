'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { type Group, MathUtils, type PerspectiveCamera, ShaderMaterial, Vector3 } from 'three'
import { scrollState } from '@/motion/scroll-state'
import { deskFragment, wallFragment } from '../shaders/desk'
import { screenFragment, worldVertex } from '../shaders/s02-screen'
import { coversView, pick } from '../uniforms'
import { aim, release } from './desk/camera'
import { type DeskLamps, DeskRoom } from './desk/DeskRoom'
import { LogoParticles } from './desk/LogoParticles'
import { deskCamera, pictureFit, pull, SCREEN, screenOn, SWITCH } from './desk/path'
import { loungePicture } from './lounge/picture'
import type { SceneProps } from './types'

const look = new Vector3()
/** Height of the symbol inside its page box, see the viewBox in Hero.tsx. */
const FILL = 802.9 / 819
/** How far in front of the monitor the logo floats, seen from the first camera position. */
const IN_FRONT = 0.46

/** C1: the desk. The logo is pulled into the monitor, the monitor wakes up, and the camera flies through it. */
export default function MonitorScene({ progress, quality }: SceneProps) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const desk = useRef<Group>(null)
  const lamps = useRef<DeskLamps>(null)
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
      release(camera, 'c1')
    },
    [camera],
  )

  useFrame(() => {
    const p = progress()
    const visible = p < SWITCH
    if (desk.current) desk.current.visible = visible
    if (!visible) {
      coversView.delete('c1')
      return release(camera, 'c1')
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

    const [on, floating] = [screenOn(p), 1 - pull(p)]
    materials.screen.uniforms.uOn!.value = on
    materials.screen.uniforms.uFit!.value = pictureFit(p)
    materials.top.uniforms.uFloating!.value = floating
    materials.top.uniforms.uLogoSize!.value = place.size
    lamps.current?.light(on, floating, place.position)
  })

  return (
    <group ref={desk} visible={false}>
      <DeskRoom {...materials} lamps={lamps}>
        <LogoParticles quality={quality} place={place} />
      </DeskRoom>
    </group>
  )
}
