'use client'
import { type ReactNode, type Ref, useImperativeHandle, useRef } from 'react'
import type { DirectionalLight, PointLight, ShaderMaterial, Vector3 } from 'three'
import { shared } from '../../uniforms'
import { EightBall, Keyboard, Monitor, MouseAndPad, Tower } from './DeskObjects'
import { SCREEN } from './path'

export type DeskLamps = {
  /** on: brightness of the monitor. floating and logoAt: the logo of light that hangs in front of it in C1. */
  light: (on: number, floating: number, logoAt?: Vector3) => void
}
type Props = {
  screen: ShaderMaterial
  wall: ShaderMaterial
  top: ShaderMaterial
  lamps: Ref<DeskLamps>
  children?: ReactNode
}

/** The desk at the beginning and at the end of the home page. C1 and C11 bring their own picture for the monitor. */
export function DeskRoom({ screen, wall, top, lamps, children }: Props) {
  const screenLight = useRef<PointLight>(null)
  const logoLight = useRef<PointLight>(null)
  const lamp = useRef<PointLight>(null)
  const sun = useRef<DirectionalLight>(null)
  useImperativeHandle(lamps, () => ({
    light(on, floating, logoAt) {
      const day = shared.uTheme.value
      if (screenLight.current) {
        screenLight.current.color.copy(shared.uAccent.value)
        screenLight.current.intensity = (0.04 + on * 0.16) * (1 - day * 0.8)
      }
      if (logoLight.current) {
        if (logoAt) logoLight.current.position.copy(logoAt)
        logoLight.current.color.copy(shared.uAccent.value)
        logoLight.current.intensity = floating * 0.2 * (1 - day)
      }
      if (lamp.current) lamp.current.intensity = 0.75 * (1 - day * 0.7)
      if (sun.current) sun.current.intensity = day * 1.7
    },
  }))
  return (
    <>
      <pointLight ref={screenLight} position={[0, 0.4, 0.12]} distance={2.5} decay={1.6} />
      <pointLight ref={logoLight} distance={2} decay={1.6} />
      <pointLight ref={lamp} position={[0.86, 0.42, 0.36]} color="#ffb14a" distance={1.6} decay={1.8} />
      <directionalLight ref={sun} position={[-1.6, 2.4, 1.8]} color="#fbfdff" />

      <mesh material={wall} position={[0, 0.7, -0.5]}>
        <planeGeometry args={[14, 8]} />
      </mesh>
      <mesh material={top} position={[0.05, 0, -0.03]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[7, 0.9]} />
      </mesh>
      <mesh position={[0.05, -0.021, 0.4]}>
        <boxGeometry args={[7, 0.04, 0.04]} />
        <meshStandardMaterial color="#0c100d" roughness={0.5} />
      </mesh>

      <Monitor>
        <mesh material={screen}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        </mesh>
      </Monitor>
      <Keyboard />
      <MouseAndPad />
      <Tower />
      <EightBall />
      {children}
    </>
  )
}
