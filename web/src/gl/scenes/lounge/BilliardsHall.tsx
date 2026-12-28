'use client'
import { useEffect, useMemo, useState } from 'react'
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  InstancedBufferAttribute,
  LatheGeometry,
  Path,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  ballFragment,
  ballVertex,
  billiardsFragment,
  coneFragment,
  coneVertex,
  feltFragment,
  feltVertex,
  glowFragment,
  glowVertex,
  ROOM,
} from '../../shaders/billiards'
import { roomVertex } from '../../shaders/pc-hall'
import type { ActiveQuality } from '../../quality'
import { pick } from '../../uniforms'
import { seeded } from '../mark-geometry'
import { Many } from '../Many'
import { placed, useOwned, useThemedMaterial } from '../parts'
import { ballFields } from './ball-fields'
import { BALL, HERO_TABLE, LAMP, rack, TABLE, TABLES } from './plan'

const { height: H, length: L, width: W, playLength: PL, playWidth: PW } = TABLE

const rectangle = (w: number, h: number, radius = 0) => {
  const [x, y] = [w / 2, h / 2]
  const shape = new Shape()
  if (!radius) return shape.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath() as Shape
  shape
    .moveTo(-x + radius, -y)
    .lineTo(x - radius, -y)
    .quadraticCurveTo(x, -y, x, -y + radius)
  shape
    .lineTo(x, y - radius)
    .quadraticCurveTo(x, y, x - radius, y)
    .lineTo(-x + radius, y)
    .quadraticCurveTo(-x, y, -x, y - radius)
  return shape.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y) as Shape
}
/** A flat frame: outer rectangle without the inner one, lying on height y. */
const frame = (outer: Shape, w: number, h: number, height: number, y: number, bevel: number) => {
  outer.holes.push(new Path(rectangle(w, h).getPoints()))
  return new ExtrudeGeometry(outer, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, y, 0)
}
const join = (parts: BufferGeometry[]) => {
  const result = mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part)))
  parts.forEach((part) => part.dispose())
  return result
}

/** A game in progress for the other tables: the same positions, turned for every second table. */
const GAME = [
  [-0.7, 0.2, 0],
  [0.32, -0.31, 5],
  [0.86, 0.24, 11],
  [-0.24, -0.42, 8],
  [0.1, 0.36, 2],
  [-0.95, -0.3, 14],
  [0.62, 0.02, 9],
] as const

/** Third stop: five tables under warm lamps. The tour ends at the last one, in front of a full rack. */
export function BilliardsHall({ quality }: { quality: ActiveQuality }) {
  const wood = useThemedMaterial('#3a1f10', '#6a4529', { roughness: 0.34, env: 0.06 })
  const enamel = useThemedMaterial('#0f3d20', '#1d6335', { roughness: 0.3, env: 0.25 })
  const cushion = useThemedMaterial('#0a3a1a', '#1f7a3c', { roughness: 0.95, env: 0 })
  const black = useThemedMaterial('#030303', '#0c0d0c', { roughness: 0.8, env: 0 })
  const maple = useThemedMaterial('#b98a50', '#cfa368', { roughness: 0.35, env: 0.1 })

  const room = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: roomVertex,
        fragmentShader: billiardsFragment,
        side: BackSide,
        uniforms: pick('uTheme', 'uBackground'),
      }),
  )
  const hero = useMemo(() => rack(), [])
  const feltOf = (balls: Array<{ x: number; z: number }>) =>
    new ShaderMaterial({
      vertexShader: feltVertex,
      fragmentShader: feltFragment,
      uniforms: {
        ...pick('uTheme', 'uBackground'),
        uBalls: {
          value: Array.from({ length: 16 }, (_, i) =>
            balls[i] ? new Vector3(balls[i].x, balls[i].z, 1) : new Vector3(),
          ),
        },
      },
    })
  const gameFelt = useOwned(() => feltOf(GAME.map(([x, z]) => ({ x, z }))))
  const heroFelt = useOwned(() => feltOf(hero))
  const cone = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: coneVertex,
        fragmentShader: coneFragment,
        uniforms: pick('uTheme'),
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
  )
  const glow = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        uniforms: pick('uTheme'),
        side: BackSide,
      }),
  )
  const [fields] = useState(ballFields)
  useEffect(() => () => fields.dispose(), [fields])
  const polish = useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: ballVertex,
        fragmentShader: ballFragment,
        uniforms: { ...pick('uTheme', 'uBackground'), uFields: { value: fields } },
      }),
  )

  const rails = useOwned(() => {
    const legs = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, z]) =>
      new BoxGeometry(0.17, H - 0.16, 0.17).translate(
        x! * (L / 2 - 0.3),
        (H - 0.16) / 2,
        z! * (W / 2 - 0.26),
      ),
    )
    return join([
      frame(rectangle(L - 0.012, W - 0.012, 0.07), PL, PW, 0.05, H + 0.002, 0.006),
      new BoxGeometry(L - 0.08, 0.19, W - 0.08).translate(0, H - 0.097, 0),
      ...legs,
    ])
  })
  const cushions = useOwned(() => frame(rectangle(PL, PW), PL - 0.09, PW - 0.09, 0.034, H, 0))
  const pockets = useOwned(() =>
    join(
      [
        [-1, -1],
        [0, -1.03],
        [1, -1],
        [1, 1],
        [0, 1.03],
        [-1, 1],
      ].map(([x, z]) =>
        new CircleGeometry(0.064, 28)
          .rotateX(-Math.PI / 2)
          .translate(x! * (PL / 2 - 0.004), H + 0.0605, z! * (PW / 2 - 0.004)),
      ),
    ),
  )
  const cloth = useOwned(() => new PlaneGeometry(PL, PW).rotateX(-Math.PI / 2))
  const shade = useOwned(
    () =>
      new LatheGeometry(
        // From the rim up, so that the outside of the shade is the front.
        [new Vector2(0.2, 0), new Vector2(0.105, 0.13), new Vector2(0.075, 0.19), new Vector2(0.03, 0.2)],
        36,
      ),
  )
  const bars = useOwned(() =>
    join([
      new BoxGeometry(LAMP.spacing * 2 + 0.3, 0.022, 0.03).translate(0, LAMP.bottom + 0.27, 0),
      ...[-1, 0, 1].map((i) =>
        new CylinderGeometry(0.008, 0.008, 0.08, 8).translate(i * LAMP.spacing, LAMP.bottom + 0.235, 0),
      ),
      ...[-0.8, 0.8].map((x) =>
        new CylinderGeometry(0.006, 0.006, 1.45, 6).translate(x, LAMP.bottom + 0.99, 0),
      ),
    ]),
  )
  const beam = useOwned(() =>
    new CylinderGeometry(0.19, 0.6, LAMP.bottom - H - 0.03, 40, 1, true).translate(
      0,
      -(LAMP.bottom - H - 0.03) / 2,
      0,
    ),
  )
  const cue = useOwned(() =>
    new CylinderGeometry(0.0065, 0.0145, 1.45, 20).rotateZ(-Math.PI / 2).translate(-0.725, 0, 0),
  )

  const at = useMemo(() => {
    const random = seeded(17)
    const others = TABLES.slice(0, 4)
    const balls = [
      ...others.flatMap((table, i) =>
        GAME.map(([x, z, number]) => ({ table, number, x: x * (i % 2 ? -1 : 1), z: z * (i % 2 ? -1 : 1) })),
      ),
      ...hero.map((ball) => ({ table: HERO_TABLE, ...ball })),
    ]
    return {
      tables: placed([...TABLES]),
      games: placed(others.map(({ x, z }, i) => ({ x, y: H + 0.0008, z, turn: i % 2 ? Math.PI : 0 }))),
      lamps: placed(
        TABLES.flatMap(({ x, z }) => [-1, 0, 1].map((i) => ({ x: x + i * LAMP.spacing, y: LAMP.bottom, z }))),
      ),
      balls: placed(
        balls.map(({ table, x, z }) => ({
          x: table.x + x,
          y: H + BALL + 0.001,
          z: table.z + z,
          turn: random() * 6.28,
          tilt: (random() - 0.5) * 1.5,
          scale: BALL,
        })),
      ),
      numbers: new Float32Array(balls.flatMap(({ table, number }) => [table.x, table.z, number])),
    }
  }, [hero])
  const ballShape = useOwned(() => {
    const geometry = quality === 'high' ? new SphereGeometry(1, 40, 26) : new SphereGeometry(1, 24, 16)
    geometry.setAttribute('ball', new InstancedBufferAttribute(at.numbers, 3))
    return geometry
  })

  return (
    <>
      <mesh material={room} position={[...ROOM.middle]}>
        <boxGeometry args={[...ROOM.size]} />
      </mesh>
      <Many geometry={rails} material={wood} at={at.tables} />
      <Many geometry={cushions} material={cushion} at={at.tables} />
      <Many geometry={pockets} material={black} at={at.tables} />
      <Many geometry={cloth} material={gameFelt} at={at.games} />
      <mesh geometry={cloth} material={heroFelt} position={[HERO_TABLE.x, H + 0.0008, HERO_TABLE.z]} />
      <Many geometry={ballShape} material={polish} at={at.balls} />
      <Many geometry={bars} material={black} at={at.tables} />
      <Many geometry={shade} material={enamel} at={at.lamps} />
      <Many geometry={shade} material={glow} at={at.lamps} />
      <Many geometry={beam} material={cone} at={at.lamps} />
      {/* The cue points at the white ball, as if the visitor were about to break. */}
      <mesh
        geometry={cue}
        material={maple}
        position={[HERO_TABLE.x - 0.72, H + 0.036, HERO_TABLE.z + 0.052]}
        rotation={[0, 0.012, -0.062]}
      />
    </>
  )
}
