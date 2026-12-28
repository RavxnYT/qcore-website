'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { type Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4 } from 'three'
import { ARENA_ART } from '@/data/types'
import { arena, arenasOnPage } from '@/motion/arena-state'
import { scrollState } from '@/motion/scroll-state'
import { arenaFragment, arenaVertex } from '../shaders/arena-art'
import { coversView, pick } from '../uniforms'
import { smoothstep } from './desk/path'
import { useOwned } from './parts'

/** C6: one full-screen picture per game. Only the one or two that can be seen are drawn (F30, F31). */
export default function ArenaScene() {
  const meshes = useRef<Array<Mesh | null>>([])
  const geometry = useOwned(() => new PlaneGeometry(1, 1))
  const [materials] = useState(() =>
    arenasOnPage().map(
      (art, i, all) =>
        new ShaderMaterial({
          vertexShader: arenaVertex,
          fragmentShader: arenaFragment,
          defines: { ART: Math.max(0, ARENA_ART.indexOf(art)) },
          uniforms: {
            ...pick('uTime', 'uTheme', 'uPointer', 'uAccent', 'uOctaves'),
            uView: { value: new Vector2(1, 1) },
            /** Left, top, right and bottom of the chapter on the screen, in pixels. */
            uBox: { value: new Vector4() },
            uShift: { value: i },
            uLean: { value: 0 },
            uTall: { value: 0 },
            uFirst: { value: i === 0 ? 1 : 0 },
            uLast: { value: i === all.length - 1 ? 1 : 0 },
          },
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }),
    ),
  )
  useEffect(
    () => () => {
      coversView.delete('c6')
      materials.forEach((material) => material.dispose())
    },
    [materials],
  )

  useFrame(() => {
    const span = scrollState.chapters.find(({ id }) => id === 'c6')
    const { width, height } = scrollState.viewport
    const { y } = scrollState
    meshes.current.forEach((mesh) => mesh && (mesh.visible = false))
    coversView.delete('c6')
    if (!span) return
    // While the chapter is pinned its screen stands still, before and after that it moves with the page.
    const top = span.pinned ? Math.max(0, span.start - y) + Math.min(0, span.end - y) : span.top - y
    const bottom = top + (span.pinned ? height : span.bottom - span.top)
    if (top >= height || bottom <= 0) return
    if (top <= 0 && bottom >= height) coversView.add('c6')

    // The border between two games stands upright at rest, or it would look into the corner of the screen.
    const between = arena.at - Math.floor(arena.at)
    const lean = smoothstep(0, 0.2, Math.min(between, 1 - between))
    const reach = (bottom - top) * 0.3 * lean
    materials.forEach((material, i) => {
      const mesh = meshes.current[i]
      const shift = i - arena.at
      if (!mesh || shift * width - reach >= width - 0.5 || (shift + 1) * width + reach <= 0.5) return
      mesh.visible = true
      material.uniforms.uView!.value.set(width, height)
      material.uniforms.uBox!.value.set(0, top, width, bottom)
      material.uniforms.uShift!.value = shift
      material.uniforms.uLean!.value = lean
      material.uniforms.uTall!.value = smoothstep(1, 0.75, width / height)
    })
  })

  return materials.map((material, i) => (
    <mesh
      key={material.uuid}
      ref={(mesh) => void (meshes.current[i] = mesh)}
      geometry={geometry}
      material={material}
      visible={false}
      frustumCulled={false}
      renderOrder={-60}
    />
  ))
}
