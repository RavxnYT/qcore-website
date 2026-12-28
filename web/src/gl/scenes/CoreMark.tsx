'use client'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { type Group, MathUtils } from 'three'
import { testMode } from '@/lib/test-mode'
import { scrollState } from '@/motion/scroll-state'
import { shared } from '../uniforms'
import { Sign } from './Sign'

export type Pose = { rotationX: number; rotationY: number; depth: number; power: number }
type Props = {
  /** Name of the page box (data-gl-anchor) that this logo fills. */
  anchor: string
  /** The position for a scroll value. Must be a pure function, so scrolling back plays it in reverse. */
  pose: () => Pose
  /** Share of the box height that the symbol fills. */
  fill?: number
}

/** The lit sign, lined up with a box on the page. */
export function CoreMark({ anchor, pose, fill = 1 }: Props) {
  const group = useRef<Group>(null)
  const started = useRef<number | null>(null)
  const [glow] = useState(() => ({ value: 0 }))

  useFrame(({ camera, clock }) => {
    const box = scrollState.anchors[anchor]
    const target = group.current
    if (!target) return
    target.visible = !!box
    if (!box || !('fov' in camera)) return
    const { width, height } = scrollState.viewport
    const unit = (2 * Math.tan(MathUtils.degToRad(camera.fov as number) / 2) * camera.position.z) / height
    const { rotationX, rotationY, depth, power } = pose()
    const top = box.fixed ? box.y : box.y - scrollState.y
    target.position.set(
      (box.x + box.width / 2 - width / 2) * unit,
      (height / 2 - (top + box.height / 2)) * unit,
      depth,
    )
    target.scale.setScalar(box.height * fill * unit)
    target.rotation.set(
      rotationX - shared.uPointer.value.y * 0.16,
      rotationY + shared.uPointer.value.x * 0.26,
      0,
    )

    // The sign switches on like a neon tube: two short flickers, then steady.
    started.current ??= clock.elapsedTime
    const age = testMode().freeze ? 9 : clock.elapsedTime - started.current
    glow.value = power * (age > 0.7 ? 1 : age > 0.45 ? 0.35 : age > 0.32 ? 0.8 : age > 0.12 ? 0.25 : 0.6)
  })
  return (
    <group ref={group} visible={false}>
      <Sign power={glow} />
    </group>
  )
}
