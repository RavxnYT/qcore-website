'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three'
import { testMode } from '@/lib/test-mode'
import { rigPoints } from '@/motion/rig-points'
import { scrollState } from '@/motion/scroll-state'
import { shared } from '../uniforms'
import { createRig } from './rig/model'
import { rigStage } from './rig/stage'
import { RIG_PARTS, rigAt } from './rig/timeline'
import type { SceneProps } from './types'

const point = new Vector3()
/** Turns of a fan per second, in radians. */
const FAN_SPEED = 9
let touch: boolean | undefined

/** C5: a PC in the dark. The pointer is the lamp (F13), scrolling takes it apart (F21, F25). */
export default function RigScene({ progress }: SceneProps) {
  const [rig] = useState(createRig)
  useEffect(() => () => rig.dispose(), [rig])

  useFrame(({ camera }, delta) => {
    const span = scrollState.chapters.find(({ id }) => id === 'c5')
    const { y, viewport, pointerSeen } = scrollState
    const { width, height } = viewport
    // Above 0 while the chapter comes in from below, and while it leaves at the top.
    const before = span ? MathUtils.clamp((span.start - y) / height, 0, 1) : 1
    const after = span ? MathUtils.clamp((y - span.end) / height, 0, 1) : 1
    rig.group.visible = !!span?.pinned && before < 1 && after < 1
    if (!rig.group.visible) return

    const unit = 2 * Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov) / 2) * camera.position.z
    const p = progress() - before * 0.35
    const { open } = rigAt(p)
    const stage = rigStage(width, height, open, 1 - open)
    rig.group.position.set(stage.x * unit, (stage.y - before + after) * unit, 0)

    // The lamp follows the pointer. On touch screens it moves by itself, and in tests it stands still.
    const { uSpot, uSpin, uPower } = rig.uniforms
    const { freeze } = testMode()
    const { x: px, y: py } = shared.uPointer.value
    const time = shared.uTime.value
    touch ??= !matchMedia('(any-pointer: fine)').matches
    if (pointerSeen && !touch && !freeze)
      uSpot.value.set((px * unit * width) / height / 2, (py * unit) / 2, 1)
    else {
      const swing = freeze ? [-0.24, 0.16] : [Math.sin(time * 0.62) * 0.2, Math.cos(time * 0.47) * 0.17]
      uSpot.value.set(
        (stage.x + swing[0]! * Math.min(1, width / height)) * unit,
        (stage.y + swing[1]!) * unit,
        1,
      )
    }
    rig.pose(p, stage, unit)
    uSpin.value = freeze ? 0.4 : (uSpin.value + delta * uPower.value * FAN_SPEED) % (Math.PI * 2)

    rigPoints.at = RIG_PARTS.map((_, i) => {
      rig.anchor(i, stage.tall, point).project(camera)
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height }
    })
    rigPoints.draw?.(progress())
  })
  return <primitive object={rig.group} visible={false} />
}
