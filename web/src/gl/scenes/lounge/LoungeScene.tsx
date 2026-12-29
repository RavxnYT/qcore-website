'use client'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BackSide,
  Color,
  type Group,
  HalfFloatType,
  type HemisphereLight,
  LinearFilter,
  type Mesh,
  PerspectiveCamera,
  type PointLight,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { chapterProgress, loungeProgress, scrollState } from '@/motion/scroll-state'
import { CORRIDOR, corridorFragment, corridorVertex } from '../../shaders/corridor'
import { insideFragment } from '../../shaders/s02-screen'
import { coreFieldVertex } from '../../shaders/s01-core-field'
import { coversView, pick, shared } from '../../uniforms'
import { stopWarmUp, warmUp } from '../../warm-up'
import { QUALITY_SETTINGS } from '../../quality'
import { screenOn, smoothstep, SWITCH } from '../desk/path'
import { Sign } from '../Sign'
import type { SceneProps } from '../types'
import { BilliardsHall } from './BilliardsHall'
import { PcHall } from './PcHall'
import { fullView, loungePicture } from './picture'
import { cameraAt, roomsAt, SIGN, type Vec3 } from './plan'

const SCALE = { high: 1, medium: 0.9, low: 0.75 }
const drawing = new Vector2()
const lampColor = new Color('#ffb14a')
/** First place in the PC hall, second place in the billiards hall. */
const LIGHTS: Array<[Vec3, Vec3]> = [
  [
    [-3.2, 1.75, -9.6],
    [9.6, 2, -17.2],
  ],
  [
    [3.2, 1.75, -9.6],
    [13.5, 2, -17.2],
  ],
  [
    [-2.2, 1.9, -15],
    [16.9, 1.95, -17.2],
  ],
]

const lookAt = new Vector3()
/** Largest turn of the head by moving the pointer: 8 degrees (plan C2). */
const FREE_LOOK = 0.14

/** A pure function of the walk, so scrolling back goes exactly the same way. */
function placeCamera(camera: PerspectiveCamera, walk: number, aspect: number) {
  const { position, look } = cameraAt(walk, aspect)
  const wide = smoothstep(0.32, 0.5, walk)
  camera.fov = aspect < 1 ? 80 - wide * 6 : 46 + wide * 9
  camera.aspect = aspect
  camera.position.set(...position)
  camera.lookAt(lookAt.set(...look))
  // Close to the opening of the Q the head stays still, or the view would touch its edge.
  const free = FREE_LOOK * (1 - 0.7 * smoothstep(0.33, 0.38, walk) * (1 - smoothstep(0.42, 0.47, walk)))
  camera.rotateY(-shared.uPointer.value.x * free)
  camera.rotateX(shared.uPointer.value.y * free * 0.5)
  camera.updateProjectionMatrix()
}

/** C2: the lounge with entrance, PC hall and billiards hall. It is also what the monitor of C1 shows. */
export default function LoungeScene({ quality }: SceneProps) {
  const gl = useThree((state) => state.gl)
  const mainScene = useThree((state) => state.scene)
  const [world] = useState(() => new Scene())
  const [camera] = useState(() => new PerspectiveCamera(46, 1, 0.05, 40))
  const [signPower] = useState(() => ({ value: 1 }))
  const [walk] = useState(() => ({ value: 0 }))
  const [wake] = useState(() => ({ value: 0 }))
  const [cameraZ] = useState(() => ({ value: 0 }))
  const hallRoom = useRef<Group>(null)
  const pcRoom = useRef<Group>(null)
  const billiardsRoom = useRef<Group>(null)
  const daylight = useRef<HemisphereLight>(null)
  const lights = useRef<Array<PointLight | null>>([])
  const [alpha] = useState(() => ({ value: 0 }))
  const warm = useRef<string | null>(null)
  const cover = useRef<Mesh>(null)

  // While the monitor is small in the view, a picture of half the size looks the same and costs a quarter.
  const targets = useMemo(() => {
    const create = () =>
      new WebGLRenderTarget(4, 4, {
        type: HalfFloatType,
        samples: quality === 'low' ? 2 : 4,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        // Only the colours are used. Copying the depth too would cost more than drawing the hall.
        resolveDepthBuffer: false,
      })
    return { small: create(), full: create() }
  }, [quality])
  const [hall] = useState(
    () =>
      new ShaderMaterial({
        vertexShader: corridorVertex,
        fragmentShader: corridorFragment,
        side: BackSide,
        uniforms: {
          ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme', 'uBackground'),
          uBrand: { value: new Color(BRAND_GREEN) },
          uWalk: walk,
        },
      }),
  )
  const [inside] = useState(
    () =>
      new ShaderMaterial({
        vertexShader: coreFieldVertex,
        fragmentShader: insideFragment,
        uniforms: { ...pick('uResolution', 'uPixelRatio'), uPicture: loungePicture, uAlpha: alpha },
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
  )
  useEffect(
    () => () => {
      loungePicture.value = null
      fullView.target = null
      coversView.delete('c2')
      targets.small.dispose()
      targets.full.dispose()
    },
    [targets],
  )
  useEffect(
    () => () => {
      stopWarmUp(world)
      hall.dispose()
      inside.dispose()
    },
    [hall, inside, world],
  )

  // Runs after the objects above and before the main picture is drawn.
  useFrame(() => {
    const { viewport, chapters, y } = scrollState
    const zoom = chapterProgress('c1')
    walk.value = loungeProgress(chapters, y)
    // The hall dissolves into the page background just before the next chapter arrives.
    alpha.value = zoom >= SWITCH ? 1 - smoothstep(0.955, 1, walk.value) : 0
    inside.visible = alpha.value > 0
    if (alpha.value === 1) coversView.add('c2')
    else coversView.delete('c2')

    // All rooms are prepared as soon as the light of the main scene exists, long before the first is seen.
    for (const picture of [targets.small, targets.full]) {
      const scale = SCALE[quality] * (picture === targets.small ? 0.5 : 1)
      gl.getDrawingBufferSize(drawing).multiplyScalar(scale).floor()
      if (picture.width === drawing.x && picture.height === drawing.y) continue
      // Made in advance: creating a large picture in the frame that needs it can be seen as a stutter.
      picture.setSize(drawing.x, drawing.y)
      gl.initRenderTarget(picture)
    }
    if (warm.current !== quality && mainScene.environment) {
      warm.current = quality
      world.environment = mainScene.environment
      void warmUp(gl, world, camera, targets.small)
      // First seen after the lamps of the desk are gone, so it is prepared on its own, without them.
      if (cover.current)
        void warmUp(
          gl,
          cover.current,
          camera,
          QUALITY_SETTINGS[quality].post === 'none' ? null : targets.small,
        )
    }

    const target = zoom < 0.42 ? targets.small : targets.full
    loungePicture.value = target.texture
    fullView.target = null
    // Nobody sees the picture while the monitor is in standby or after the hall has dissolved.
    if (walk.value >= 1 || (zoom < SWITCH && screenOn(zoom) === 0)) return

    world.environment = mainScene.environment
    world.environmentIntensity = mainScene.environmentIntensity
    placeCamera(camera, walk.value, viewport.width / viewport.height)

    const rooms = roomsAt(walk.value)
    if (hallRoom.current) hallRoom.current.visible = rooms.hall
    if (pcRoom.current) pcRoom.current.visible = rooms.pcs
    if (billiardsRoom.current) billiardsRoom.current.visible = rooms.billiards
    cameraZ.value = camera.position.z
    wake.value = smoothstep(0.14, 0.4, walk.value)
    // Three lights are enough for both halls. They change place while the view turns through the passage.
    const toLamps = smoothstep(0.6, 0.72, walk.value)
    lights.current.forEach((light, i) => {
      if (!light) return
      const [from, to] = LIGHTS[i]!
      light.position.set(...(toLamps < 0.5 ? from : to))
      light.color.copy(shared.uAccent.value).lerp(lampColor, toLamps)
      light.intensity =
        Math.abs(toLamps - 0.5) * 2 * (toLamps < 0.5 ? 4.2 * wake.value : 7) * (1 - shared.uTheme.value * 0.4)
    })
    if (daylight.current) daylight.current.intensity = shared.uTheme.value * 1.5
    gl.setRenderTarget(target)
    gl.clear()
    gl.render(world, camera)
    gl.setRenderTarget(null)
    // A page change draws over the lounge, so then it has to go the long way.
    if (alpha.value === 1 && !shared.uTransition.value.x) fullView.target = target
  })

  const length = CORRIDOR.near - CORRIDOR.far
  return (
    <>
      {createPortal(
        <>
          {LIGHTS.map((_, i) => (
            <pointLight key={i} ref={(light) => void (lights.current[i] = light)} distance={9} decay={1.7} />
          ))}
          <hemisphereLight ref={daylight} args={['#f4faff', '#c9d6c8', 0]} />
          <group ref={hallRoom}>
            <mesh material={hall} position={[0, CORRIDOR.height / 2, CORRIDOR.far + length / 2]}>
              <boxGeometry args={[CORRIDOR.halfWidth * 2, CORRIDOR.height, length]} />
            </mesh>
            <group position={[...SIGN.center]} scale={SIGN.height}>
              <Sign power={signPower} halo={false} />
            </group>
          </group>
          <group ref={pcRoom} visible={false}>
            <PcHall wake={wake} cameraZ={cameraZ} quality={quality} />
          </group>
          <group ref={billiardsRoom} visible={false}>
            <BilliardsHall quality={quality} />
          </group>
        </>,
        world,
      )}
      <mesh ref={cover} material={inside} frustumCulled={false} renderOrder={50}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    </>
  )
}
