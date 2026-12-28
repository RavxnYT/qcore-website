'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, MathUtils, type MeshStandardMaterial, ShaderMaterial } from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { faceFragment, faceVertex, haloFragment, haloVertex } from '../shaders/mark'
import { ledFragment, ledVertex } from '../shaders/s07-led'
import { pick, shared } from '../uniforms'
import { reflectRoom } from './parts'
import { bodyGeometry, faceGeometry, ledGeometry } from './mark-geometry'

/** The Q symbol as a lit sign, 1 unit high: dark metal body, green acrylic front, LED strip in the RGB colour. */
export function Sign({ power, halo = true }: { power: { value: number }; halo?: boolean }) {
  const metal = useRef<MeshStandardMaterial>(null)
  const parts = useMemo(
    () => ({
      body: bodyGeometry(),
      face: faceGeometry(),
      led: ledGeometry(),
      faceMaterial: new ShaderMaterial({
        vertexShader: faceVertex,
        fragmentShader: faceFragment,
        uniforms: {
          ...pick('uTheme'),
          uPower: power,
          uBrand: { value: new Color(BRAND_GREEN) },
          uInk: { value: new Color('#0b1a0e') },
        },
      }),
      ledMaterial: new ShaderMaterial({
        vertexShader: ledVertex,
        fragmentShader: ledFragment,
        uniforms: { ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'), uPower: power },
        side: 2,
      }),
      haloMaterial: new ShaderMaterial({
        vertexShader: haloVertex,
        fragmentShader: haloFragment,
        uniforms: { ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'), uPower: power },
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    }),
    [power],
  )
  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts])
  useFrame(({ scene }) => {
    if (metal.current) reflectRoom(metal.current, scene)
    if (metal.current) metal.current.envMapIntensity = MathUtils.lerp(1.1, 0.55, shared.uTheme.value)
  })
  return (
    <>
      {halo && (
        <mesh material={parts.haloMaterial} position-z={-0.5} scale={2.6} renderOrder={-5}>
          <planeGeometry />
        </mesh>
      )}
      <mesh geometry={parts.body}>
        <meshStandardMaterial ref={metal} color="#141b16" metalness={0.92} roughness={0.32} />
      </mesh>
      <mesh geometry={parts.face} material={parts.faceMaterial} />
      <mesh geometry={parts.led} material={parts.ledMaterial} position-z={-0.008} />
    </>
  )
}
