'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three'
import { testMode } from '@/lib/test-mode'
import { rigPoints } from '@/motion/rig-points'
import { scrollState } from '@/motion/scroll-state'
import { shared } from '../uniforms'
import { createRig, rigStock } from './rig/model'
import { rigStage } from './rig/stage'
import { RIG_PARTS, rigAt } from './rig/timeline'
import type { SceneProps } from './types'

/** Called by the scene manager before the scene is shown for the first time. */
export const prepare = () => rigStock.prepare()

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
    // The PC and its names use the part of the screen that no address bar covers.
    const { free } = viewport
    // Above 0 while the chapter comes in from below, and while it leaves at the top.
    const before = span ? MathUtils.clamp((span.start - y) / height, 0, 1) : 1
    const after = span ? MathUtils.clamp((y - span.end) / height, 0, 1) : 1
    rig.group.visible = !!span?.pinned && before < 1 && after < 1
    if (!rig.group.visible) return

    const view = 2 * Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov) / 2) * camera.position.z
    const unit = (view * free) / height
    const p = progress() - before * 0.35
    const { open } = rigAt(p)
    const text = scrollState.anchors[p < 0.5 ? 'c5-intro' : 'c5-end']
    const stage = rigStage(width, free, open, 1 - open, text?.fixed ? text.y : undefined)
    // The middle of that part is a little above the middle of the canvas.
    const lift = (view - unit) / 2 - ((scrollState.drop / 2) * view) / height
    rig.group.position.set(stage.x * unit, stage.y * unit + lift + (after - before) * view, 0)

    // The lamp follows the pointer. On touch screens it moves by itself, and in tests it stands still.
    const { uSpot, uSpin, uPower } = rig.uniforms
    const { freeze } = testMode()
    const { x: px, y: py } = shared.uPointer.value
    const time = shared.uTime.value
    touch ??= !matchMedia('(any-pointer: fine)').matches
    if (pointerSeen && !touch && !freeze)
      uSpot.value.set((px * view * width) / height / 2, (py * view) / 2, 1)
    else {
      const swing = freeze ? [-0.24, 0.16] : [Math.sin(time * 0.62) * 0.2, Math.cos(time * 0.47) * 0.17]
      uSpot.value.set(
        (stage.x + swing[0]! * Math.min(1, width / free)) * unit,
        (stage.y + swing[1]!) * unit + lift,
        1,
      )
    }
    rig.pose(p, stage, unit)
    uSpin.value = freeze ? 0.4 : (uSpin.value + delta * uPower.value * FAN_SPEED) % (Math.PI * 2)

    rigPoints.at = RIG_PARTS.map((_, i) => {
      rig.anchor(i, stage.tall, point).project(camera)
      // The names move together with the PC, so their places are counted without that.
      return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height - scrollState.drop / 2 }
    })
    rigPoints.draw?.(progress())
  })
  return <primitive object={rig.group} visible={false} />
}
