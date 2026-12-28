'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import {
  AdditiveBlending,
  Color,
  CustomBlending,
  type Group,
  MathUtils,
  type Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  type PerspectiveCamera,
  PlaneGeometry,
  type Points,
  ShaderMaterial,
  Vector3,
} from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { testMode } from '@/lib/test-mode'
import { scrollState } from '@/motion/scroll-state'
import {
  beamFragment,
  dustFragment,
  dustVertex,
  poolFragment,
  poolVertex,
  trophyFragment,
  trophyVertex,
} from '../shaders/trophy'
import { pick, shared } from '../uniforms'
import { markTexture } from './cards/mark-texture'
import { useOwned } from './parts'
import { trophyStock } from './trophy/model'
import { trophyAt } from './trophy/timeline'
import type { SceneProps } from './types'

/** Called by the scene manager before the scene is shown for the first time. */
export const prepare = () => trophyStock.prepare()

/** The camera looks down a little, so the rim and the floor can be seen. */
const PITCH = 0.13

/** C8: a trophy in the dark. The lamp comes on, it turns to the visitor and the logo is engraved (F11). */
export default function TrophyScene({ progress, quality }: SceneProps) {
  const root = useRef<Group>(null)
  const cup = useRef<Group>(null)
  const mirror = useRef<Group>(null)
  const beam = useRef<Mesh>(null)
  const dust = useRef<Points>(null)

  const [values] = useState(() => ({
    uFade: { value: 0 },
    uLamp: { value: 0 },
    uEngraved: { value: 0 },
    uSize: { value: 1 },
    uMiddle: { value: new Vector3() },
    uBrand: { value: new Color(BRAND_GREEN) },
    uMark: { value: markTexture() },
    uPoint: { value: 4 },
  }))
  const [material] = useState(() => {
    const lit = { ...values, ...pick('uTheme', 'uAccent', 'uTime') }
    const metal = (isMirror: number) =>
      new ShaderMaterial({
        vertexShader: trophyVertex,
        fragmentShader: trophyFragment,
        uniforms: { ...lit, uMirror: { value: isMirror } },
        transparent: true,
      })
    const light = { transparent: true, depthWrite: false, blending: AdditiveBlending }
    return {
      cup: metal(0),
      mirror: metal(1),
      pool: new ShaderMaterial({
        vertexShader: poolVertex,
        fragmentShader: poolFragment,
        uniforms: lit,
        transparent: true,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
      }),
      beam: new ShaderMaterial({
        vertexShader: poolVertex,
        fragmentShader: beamFragment,
        uniforms: lit,
        ...light,
      }),
      dust: new ShaderMaterial({
        vertexShader: dustVertex,
        fragmentShader: dustFragment,
        uniforms: lit,
        ...light,
      }),
    }
  })
  useEffect(() => () => Object.values(material).forEach((one) => one.dispose()), [material])
  const geometry = {
    cup: useOwned(() => trophyStock.get('cup')),
    foot: useOwned(() => trophyStock.get('foot')),
    dust: useOwned(() => trophyStock.get('dust')),
    pool: useOwned(() => new PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2)),
    beam: useOwned(() => new PlaneGeometry(1.5, 1.75)),
  }

  useFrame(({ camera: site, gl }) => {
    const group = root.current
    if (!group || !cup.current || !mirror.current || !beam.current) return
    const camera = site as PerspectiveCamera
    const span = scrollState.chapters.find(({ id }) => id === 'c8')
    const box = scrollState.anchors['c8-trophy']
    const { y, viewport } = scrollState
    const { width, height } = viewport
    const p = progress()
    const at = trophyAt(p)
    const after = span ? MathUtils.clamp((y - span.end) / height, 0, 1) : 1
    group.visible = !!span?.pinned && !!box?.fixed && at.shape > 0 && after < 1
    if (!group.visible || !box) return

    const unit = (2 * Math.tan(MathUtils.degToRad(camera.fov) / 2) * camera.position.z) / height
    // As large as the place on the page allows, with room for the handles and the picture in the floor.
    const size = Math.min(box.height * 0.88, box.width * 1.05) * unit
    const foot = height / 2 - (box.y + box.height * 0.93) + after * height
    group.position.set((box.x + box.width / 2 - width / 2) * unit, foot * unit, 0)
    group.scale.setScalar(size)
    const { freeze } = testMode()
    const sway = freeze ? 0 : 1
    const { x: px, y: py } = shared.uPointer.value
    group.rotation.set(PITCH - py * 0.04 * sway, 0, 0)
    // It is never quite still: a slow swing, and it turns a little toward the pointer.
    const turn = at.turn + (px * 0.22 + Math.sin(shared.uTime.value * 0.5) * 0.05) * sway * at.lamp
    cup.current.rotation.y = mirror.current.rotation.y = turn
    values.uFade.value = at.shape
    values.uLamp.value = at.lamp
    values.uEngraved.value = at.engraved
    values.uSize.value = size
    values.uMiddle.value.copy(group.position)
    values.uMiddle.value.y += size * 0.5
    values.uPoint.value = Math.max(2, height / 260) * gl.getPixelRatio()
    beam.current.visible = at.lamp > 0 && shared.uTheme.value < 1
    if (dust.current) dust.current.visible = beam.current.visible
  })

  return (
    <group ref={root} visible={false}>
      <mesh
        ref={beam}
        geometry={geometry.beam}
        material={material.beam}
        position={[0, 0.8, -0.35]}
        renderOrder={-9}
      />
      <group ref={mirror} scale={[1, -1, 1]}>
        <mesh geometry={geometry.foot} material={material.mirror} renderOrder={-8} />
      </group>
      <mesh geometry={geometry.pool} material={material.pool} renderOrder={-7} />
      <group ref={cup}>
        <mesh geometry={geometry.foot} material={material.cup} renderOrder={-6} />
        <mesh geometry={geometry.cup} material={material.cup} renderOrder={-6} />
      </group>
      {quality !== 'low' && (
        <points
          geometry={geometry.dust}
          material={material.dust}
          ref={dust}
          renderOrder={-5}
          frustumCulled={false}
        />
      )}
    </group>
  )
}
