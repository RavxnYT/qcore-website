'use client'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ExtrudeGeometry,
  type InstancedMesh,
  Matrix4,
  RingGeometry,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ledFragment, ledVertex } from '../../shaders/s07-led'
import { pick } from '../../uniforms'
import { useOwned, useThemedMaterial, withAlong } from '../parts'
import { ledGeometry, toShape, type Point } from '../mark-geometry'
import { KEY, KEYBOARD, keyboardKeys } from './keyboard'
import { SCREEN } from './path'

const useLed = (power: number) =>
  useOwned(
    () =>
      new ShaderMaterial({
        vertexShader: ledVertex,
        fragmentShader: ledFragment,
        uniforms: { ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'), uPower: { value: power } },
        side: 2,
      }),
  )

export function Monitor({ children }: { children: React.ReactNode }) {
  const plastic = useThemedMaterial('#0b0e0c', '#1b211d', { roughness: 0.42, env: 0.7 })
  const metal = useThemedMaterial('#1a201c', '#3a433d', { roughness: 0.3, metalness: 0.85 })
  const body = useOwned(
    () => new RoundedBoxGeometry(SCREEN.width + 0.018, SCREEN.height + 0.026, 0.022, 3, 0.006),
  )
  const foot = useOwned(() => {
    const corners: Point[] = [
      [0, 0.1],
      [0.13, 0.055],
      [0.13, -0.055],
      [0, -0.1],
      [-0.13, -0.055],
      [-0.13, 0.055],
    ]
    const shape = new ExtrudeGeometry(toShape(corners), {
      depth: 0.007,
      bevelEnabled: true,
      bevelSize: 0.002,
      bevelThickness: 0.002,
      bevelSegments: 2,
    })
    return shape.rotateX(-Math.PI / 2)
  })
  return (
    <group>
      <group position={[SCREEN.x, SCREEN.y, SCREEN.z]}>
        <mesh geometry={body} material={plastic} position={[0, -0.003, -0.0122]} />
        {children}
      </group>
      <mesh material={metal} position={[0, 0.17, SCREEN.z - 0.045]} rotation-x={0.1}>
        <boxGeometry args={[0.055, 0.34, 0.016]} />
      </mesh>
      <mesh geometry={foot} material={metal} position={[0, 0.001, SCREEN.z - 0.04]} />
    </group>
  )
}

/** Light under each key, a little wider than the key itself, so it shines through the gaps only. */
function keyGlow(keys: ReturnType<typeof keyboardKeys>) {
  const position: number[] = []
  const along: number[] = []
  for (const { x, z, width } of keys) {
    const [w, d] = [width / 2 + 0.0004, KEY / 2 + 0.0004]
    for (const [sx, sz] of [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const) {
      position.push(x + sx * w, 0, z + sz * d)
      along.push((x + sx * w) / KEYBOARD.width + 0.5)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('along', new BufferAttribute(new Float32Array(along), 1))
  return geometry
}

export function Keyboard() {
  const keys = useMemo(() => keyboardKeys(), [])
  const mesh = useRef<InstancedMesh>(null)
  const caps = useThemedMaterial('#0d110e', '#e9efeb', { roughness: 0.6, env: 0.6 })
  const frame = useThemedMaterial('#0a0d0b', '#d5dcd3', { roughness: 0.35, metalness: 0.5, env: 0.8 })
  const light = useLed(0.36)
  const cap = useOwned(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.14))
  const glow = useOwned(() => keyGlow(keys))
  const base = useOwned(
    () => new RoundedBoxGeometry(KEYBOARD.width + 0.012, 0.016, KEYBOARD.depth + 0.012, 3, 0.005),
  )
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    keys.forEach((key, i) => {
      matrix.makeScale(key.width - 0.0026, 0.0095, KEY - 0.0026).setPosition(key.x, 0.0225, key.z)
      mesh.current?.setMatrixAt(i, matrix)
    })
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  }, [keys])
  return (
    <group position={[-0.03, 0.004, 0.17]} rotation-x={0.05}>
      <mesh geometry={base} material={frame} position-y={0.008} />
      <mesh geometry={glow} material={light} position-y={0.0168} />
      <instancedMesh ref={mesh} args={[cap, caps, keys.length]} frustumCulled={false} />
    </group>
  )
}

export function MouseAndPad() {
  const pad = useThemedMaterial('#0a0e0b', '#252d27', { roughness: 0.95, env: 0.3 })
  const shell = useThemedMaterial('#101511', '#eef3ef', { roughness: 0.38, env: 0.9 })
  const edge = useLed(0.55)
  const wheel = useLed(0.8)
  const outline: Point[] = [
    [-0.29, -0.16],
    [0.4, -0.16],
    [0.46, -0.125],
    [0.46, 0.16],
    [-0.23, 0.16],
    [-0.29, 0.125],
  ]
  const cloth = useOwned(() =>
    new ExtrudeGeometry(toShape(outline), { depth: 0.0035, bevelEnabled: false }).rotateX(-Math.PI / 2),
  )
  const border = useOwned(() => ledGeometry(-0.0035, 0.0028, outline).rotateX(-Math.PI / 2))
  const stripe = useOwned(() => withAlong(new BoxGeometry(0.004, 0.006, 0.03), (u) => u))
  return (
    <>
      <group position={[0, 0.0006, 0.19]}>
        <mesh geometry={cloth} material={pad} />
        <mesh geometry={border} material={edge} position-y={0.0041} />
      </group>
      <group position={[0.31, 0.012, 0.18]} rotation-y={0.18}>
        <mesh material={shell} scale={[0.031, 0.026, 0.059]}>
          <sphereGeometry args={[1, 40, 24]} />
        </mesh>
        <mesh geometry={stripe} material={wheel} position={[0, 0.0225, -0.027]} rotation-x={-0.35} />
      </group>
    </>
  )
}

export function Tower() {
  const shell = useThemedMaterial('#0a0e0b', '#e8ede6', { roughness: 0.4, metalness: 0.2 })
  const dark = useThemedMaterial('#050705', '#20271f', { roughness: 0.25, env: 1.1 })
  const ring = useLed(0.85)
  const hub = useThemedMaterial('#111712', '#39423a', { roughness: 0.5 })
  const box = useOwned(() => new RoundedBoxGeometry(0.22, 0.46, 0.42, 3, 0.008))
  const fan = useOwned(() =>
    withAlong(new RingGeometry(0.056, 0.0605, 64), (_u, _v, x, y) => Math.atan2(y, x) / (Math.PI * 2) + 0.5),
  )
  return (
    <group position={[0.83, 0.235, -0.08]} rotation-y={-0.42}>
      <mesh geometry={box} material={shell} />
      <mesh material={dark} position-z={0.2105}>
        <planeGeometry args={[0.19, 0.43]} />
      </mesh>
      {[0.138, 0, -0.138].map((y) => (
        <group key={y} position={[0, y, 0.2125]}>
          <mesh geometry={fan} material={ring} />
          <mesh material={hub}>
            <circleGeometry args={[0.018, 32]} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} material={hub} rotation-z={(i / 7) * Math.PI * 2} position-z={-0.0006}>
              <planeGeometry args={[0.014, 0.1]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** The billiards half of the lounge has its place on the desk too. */
export function EightBall() {
  const [texture] = useState(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const draw = canvas.getContext('2d')!
    draw.fillStyle = '#070807'
    draw.fillRect(0, 0, 512, 256)
    // Drawn from circles, so it does not depend on a font being loaded.
    draw.fillStyle = '#f4f1e6'
    draw.beginPath()
    draw.ellipse(256, 118, 46, 46, 0, 0, Math.PI * 2)
    draw.fill()
    draw.strokeStyle = '#070807'
    draw.lineWidth = 8.5
    for (const [y, radius] of [
      [104, 9.5],
      [130, 12.5],
    ] as const) {
      draw.beginPath()
      draw.ellipse(256, y, radius, radius, 0, 0, Math.PI * 2)
      draw.stroke()
    }
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 4
    return result
  })
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[-0.385, 0.0286, 0.03]} rotation={[0.5, -2.05, 0.1]}>
      <sphereGeometry args={[0.0286, 48, 32]} />
      <meshPhysicalMaterial map={texture} roughness={0.22} clearcoat={1} clearcoatRoughness={0.06} />
    </mesh>
  )
}
