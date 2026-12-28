import { scrollState } from '@/motion/scroll-state'
import { CoreMark } from './CoreMark'

/** C11 for now: the sign turns back to face you at the end of the page. The full portal arrives in step M4. */
export default function ExitScene() {
  return (
    <CoreMark
      anchor="exit-mark"
      fill={0.94}
      pose={() => {
        const box = scrollState.anchors['exit-mark']
        const { height } = scrollState.viewport
        // 0 when the box enters at the bottom, 1 when it is centred.
        const entered = box ? (scrollState.y + height - box.y) / (height / 2 + box.height / 2) : 0
        const p = Math.min(1, Math.max(0, entered))
        const eased = 1 - (1 - p) ** 3
        return {
          rotationX: 0,
          rotationY: (1 - eased) * -1.9,
          depth: (1 - eased) * -3,
          power: 0.25 + 0.75 * eased,
        }
      }}
    />
  )
}
