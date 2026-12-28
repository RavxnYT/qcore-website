'use client'
import { useMemo, useState } from 'react'
import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  InstancedBufferAttribute,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  manyLedFragment,
  manyLedVertex,
  pcHallFragment,
  roomVertex,
  screensFragment,
  screensVertex,
} from '../../shaders/pc-hall'
import type { ActiveQuality } from '../../quality'
import { pick } from '../../uniforms'
import { faceGeometry, seeded } from '../mark-geometry'
import { Many } from '../Many'
import { placed, useOwned, useThemedMaterial, withAlong } from '../parts'
import { PC_HALL, ROWS, SEAT, seats, SEATS_PER_SIDE } from './plan'

const { deskHeight: H, deskDepth: D } = SEAT
const LED_VALUES = ['uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'] as const

/** Makes boxes with rounded edges. More steps are rounder; only High shows the difference. */
const boxes =
  (steps: number) =>
  (w: number, h: number, d: number, x: number, y: number, z: number, radius = 0.01, tilt = 0) => {
    const geometry = radius
      ? new RoundedBoxGeometry(w, h, d, steps, radius)
      : new BoxGeometry(w, h, d).toNonIndexed()
    return geometry.rotateX(tilt).translate(x, y, z)
  }
type Box = ReturnType<typeof boxes>
/** Joins simple shapes into one, so that a whole chair is a single draw call. */
const join = (parts: BufferGeometry[]) => {
  const result = mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part)))
  parts.forEach((part) => part.dispose())
  return result
}

function chair(box: Box) {
  const base = Array.from({ length: 5 }, (_, i) => {
    const arm = box(0.045, 0.03, 0.3, 0, 0.075, 0.15, 0.008)
    return arm.rotateY((i / 5) * Math.PI * 2)
  })
  return join([
    ...base,
    new CylinderGeometry(0.028, 0.028, 0.32, 10).translate(0, 0.25, 0),
    box(0.5, 0.1, 0.5, 0, 0.46, 0, 0.04),
    box(0.075, 0.13, 0.46, -0.245, 0.5, 0, 0.03),
    box(0.075, 0.13, 0.46, 0.245, 0.5, 0, 0.03),
    box(0.4, 0.78, 0.085, 0, 0.9, 0.235, 0.04, 0.16),
    box(0.1, 0.5, 0.13, -0.225, 0.8, 0.205, 0.04, 0.16),
    box(0.1, 0.5, 0.13, 0.225, 0.8, 0.205, 0.04, 0.16),
    box(0.06, 0.03, 0.27, -0.31, 0.69, -0.02, 0.012),
    box(0.06, 0.03, 0.27, 0.31, 0.69, -0.02, 0.012),
  ])
}
const chairStripes = (box: Box) =>
  join([
    box(0.014, 0.5, 0.135, -0.172, 0.8, 0.208, 0, 0.16),
    box(0.014, 0.5, 0.135, 0.172, 0.8, 0.208, 0, 0.16),
  ])

const screenPicture = () => {
  const geometry = new PlaneGeometry(0.6, 0.338)
  const random = seeded(29)
  const seat = new Float32Array(seats.length * 2)
  // Neighbours never show the same mood.
  seats.forEach((_, i) => seat.set([(i * 2 + Math.floor(i / SEATS_PER_SIDE)) % 5, random()], i * 2))
  geometry.setAttribute('seat', new InstancedBufferAttribute(seat, 2))
  return geometry
}

/** Second stop: rows of gaming PCs. Everything exists once per seat but is drawn in one call per part. */
type Props = { wake: { value: number }; cameraZ: { value: number }; quality: ActiveQuality }
export function PcHall({ wake, cameraZ, quality }: Props) {
  const [box] = useState(() => boxes(quality === 'high' ? 2 : 1))
  const dark = useThemedMaterial('#0b0f0c', '#232b25', { roughness: 0.45, env: 1.5 })
  const chairSkin = useThemedMaterial('#0d110e', '#2a322c', { roughness: 0.55, env: 1.9 })
  const stripe = useThemedMaterial('#1c8f22', '#1c8f22', { roughness: 0.5, env: 0.6 })
  const deskTop = useThemedMaterial('#101511', '#dfe7de', { roughness: 0.35, env: 1.4 })
  const keys = useThemedMaterial('#0c100d', '#e3eae4', { roughness: 0.6, env: 0.6 })

  const room = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: roomVertex,
        fragmentShader: pcHallFragment,
        side: BackSide,
        uniforms: { ...pick(...LED_VALUES, 'uBackground'), uWake: wake },
      }),
  )
  const led = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: manyLedVertex,
        fragmentShader: manyLedFragment,
        uniforms: { ...pick(...LED_VALUES), uWake: wake, uPower: { value: 0.75 } },
        side: 2,
      }),
  )
  const screens = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: screensVertex,
        fragmentShader: screensFragment,
        uniforms: { ...pick(...LED_VALUES), uCameraZ: cameraZ },
      }),
  )

  const chairShape = useOwned(() => chair(box))
  const stripes = useOwned(() => chairStripes(box))
  const emblem = useOwned(faceGeometry)
  const picture = useOwned(screenPicture)
  const deskShape = useOwned(() => {
    const width = SEATS_PER_SIDE * SEAT.spacing
    return join([
      box(width, 0.035, D, 0, H - 0.0175, 0, 0.008),
      box(0.04, H - 0.04, D - 0.08, -width / 2 + 0.03, (H - 0.04) / 2, 0, 0),
      box(0.04, H - 0.04, D - 0.08, width / 2 - 0.03, (H - 0.04) / 2, 0, 0),
      box(width - 0.1, 0.35, 0.02, 0, H - 0.22, -D / 2 + 0.05, 0),
    ])
  })
  const edge = useOwned(() => withAlong(new PlaneGeometry(SEATS_PER_SIDE * SEAT.spacing, 0.008), (u) => u))
  const monitor = useOwned(() =>
    join([
      box(0.618, 0.36, 0.022, 0, H + 0.345, -0.2, 0.006),
      box(0.04, 0.2, 0.018, 0, H + 0.12, -0.225, 0),
      new CylinderGeometry(0.11, 0.115, 0.012, 6).translate(0, H + 0.006, -0.21),
    ]),
  )
  const keyboard = useOwned(() => {
    const rows = Array.from({ length: 5 }, (_, i) =>
      box(0.33, 0.012, 0.0165, 0, H + 0.022, 0.085 + i * 0.019, 0.003),
    )
    return join([
      ...rows,
      new RoundedBoxGeometry(0.035, 0.026, 0.066, 2, 0.012).translate(0.27, H + 0.013, 0.13),
    ])
  })
  const underKeys = useOwned(() =>
    withAlong(
      new PlaneGeometry(0.345, 0.108).rotateX(-Math.PI / 2).translate(0, H + 0.0165, 0.123),
      (u) => u,
    ),
  )
  const tower = useOwned(() => box(0.2, 0.42, 0.4, 0.5, H + 0.21, -0.12, 0.008))
  const fans = useOwned(() => {
    const rings = [0.12, 0, -0.12].map((y) =>
      withAlong(
        new RingGeometry(0.046, 0.051, 32),
        (_u, _v, x, yy) => Math.atan2(yy, x) / 6.2832 + 0.5,
      ).translate(0.5, H + 0.21 + y, 0.082),
    )
    return mergeGeometries(rings)
  })

  const at = useMemo(() => {
    const random = seeded(5)
    return {
      seats: placed(seats),
      pictures: placed(seats.map(({ x, z }) => ({ x, y: H + 0.348, z: z - 0.1885 }))),
      chairs: placed(
        seats.map(({ x, z }) => ({
          x: x + (random() - 0.5) * 0.12,
          z: z + 0.72 + random() * 0.14,
          turn: (random() - 0.5) * 0.7,
        })),
      ),
      rows: placed(
        ROWS.flatMap(({ z, sides }) =>
          sides.map((side) => ({ x: side * (SEAT.first + ((SEATS_PER_SIDE - 1) * SEAT.spacing) / 2), z })),
        ),
      ),
    }
  }, [])
  const emblems = useMemo(() => {
    const [local] = placed([{ x: 0, y: 1.06, z: 0.31, tilt: 0.16, scale: 0.13 }])
    return at.chairs.map((matrix) => matrix.clone().multiply(local!))
  }, [at])
  const edges = useMemo(
    () =>
      at.rows.map((matrix) => matrix.clone().multiply(placed([{ x: 0, y: H - 0.02, z: D / 2 + 0.002 }])[0]!)),
    [at],
  )

  const size = PC_HALL.max.map((v, i) => v - PC_HALL.min[i]!) as [number, number, number]
  const middle = PC_HALL.max.map((v, i) => (v + PC_HALL.min[i]!) / 2) as [number, number, number]
  return (
    <>
      <mesh material={room} position={middle}>
        <boxGeometry args={size} />
      </mesh>
      <Many geometry={deskShape} material={deskTop} at={at.rows} />
      <Many geometry={edge} material={led} at={edges} />
      <Many geometry={monitor} material={dark} at={at.seats} />
      <Many geometry={picture} material={screens} at={at.pictures} />
      <Many geometry={keyboard} material={keys} at={at.seats} />
      <Many geometry={underKeys} material={led} at={at.seats} />
      <Many geometry={tower} material={dark} at={at.seats} />
      <Many geometry={fans} material={led} at={at.seats} />
      <Many geometry={chairShape} material={chairSkin} at={at.chairs} />
      <Many geometry={stripes} material={stripe} at={at.chairs} />
      <Many geometry={emblem} material={stripe} at={emblems} />
    </>
  )
}
