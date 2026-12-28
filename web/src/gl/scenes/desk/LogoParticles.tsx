'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  NormalBlending,
  type Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { testMode } from '@/lib/test-mode'
import { chapterProgress, scrollState } from '@/motion/scroll-state'
import { PARTICLES, type ActiveQuality } from '../../quality'
import { particleFragment, particleVertex } from '../../shaders/s06-particles'
import { pick, shared } from '../../uniforms'
import { logoParticles } from '../mark-geometry'
import { FOV, pull, SCREEN } from './path'

export function LogoParticles({
  quality,
  place,
}: {
  quality: ActiveQuality
  place: { position: Vector3; size: number; turn: number; tilt: number }
}) {
  const points = useRef<Points>(null)
  const count = PARTICLES[quality]
  const geometry = useMemo(() => {
    const { position, extra } = logoParticles(count)
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(position, 3))
    result.setAttribute('random', new BufferAttribute(extra, 4))
    return result
  }, [count])
  const [material] = useState(
    () =>
      new ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        uniforms: {
          ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme'),
          uPull: { value: 0 },
          uSize: { value: 0.01 },
          uHeight: { value: 1 },
          uPushOn: { value: 0 },
          uStrength: { value: 1 },
          uTarget: { value: new Vector2(SCREEN.width * 0.8, SCREEN.height * 0.8) },
          uScreenAt: { value: new Vector3(SCREEN.x, SCREEN.y, SCREEN.z + 0.002) },
          uBrand: { value: new Color(BRAND_GREEN) },
          uInk: { value: new Color('#0b1a0e') },
        },
        transparent: true,
        depthWrite: false,
      }),
  )
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  useFrame(({ gl }) => {
    const target = points.current
    if (!target) return
    const amount = pull(chapterProgress('c1'))
    target.visible = amount < 1
    if (!target.visible) return
    const { uPull, uSize, uHeight, uPushOn, uStrength } = material.uniforms
    uPull!.value = amount
    // Fewer particles are drawn larger, so the logo looks equally solid at every level.
    uSize!.value = place.size * (1.55 / Math.sqrt(count)) * (1 + shared.uTheme.value * 0.7)
    uHeight!.value =
      (scrollState.viewport.height * gl.getPixelRatio()) / (2 * Math.tan((FOV * Math.PI) / 360))
    uPushOn!.value = scrollState.pointerSeen && !testMode().freeze ? 1 : 0
    uStrength!.value = 0.62
    // Light adds up at night. By day the particles are ink and have to cover the bright wall.
    material.blending = shared.uTheme.value > 0.5 ? NormalBlending : AdditiveBlending
    target.position.copy(place.position)
    target.scale.setScalar(place.size)
    target.rotation.set(
      place.tilt - shared.uPointer.value.y * 0.14,
      place.turn + shared.uPointer.value.x * 0.24,
      0,
      'YXZ',
    )
  })
  return (
    <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={20} />
  )
}
