import { animate } from '@/motion/loop'

type Pose = { x: number; y: number; turnX: number; turnY: number }
const REST: Pose = { x: 0, y: 0, turnX: 0, turnY: 0 }
const known = new Map<HTMLElement, { pose: Pose; stop: () => void }>()

/** Fast at first, then slow. For following the pointer. */
const follow = (t: number) => 1 - (1 - t) ** 4
/** Swings past the end and back, like a spring. For letting go. */
export const spring = (t: number) => (t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t - 0.125) * 4 * Math.PI) + 1)

function move(element: HTMLElement, to: Partial<Pose>, seconds: number, ease: (t: number) => number) {
  const state = known.get(element) ?? { pose: { ...REST }, stop: () => {} }
  known.set(element, state)
  state.stop()
  const from = { ...state.pose }
  const target = { ...from, ...to }
  state.stop = animate(
    { from: 0, to: 1, seconds, ease },
    (t) => {
      const at = (key: keyof Pose) => (state.pose[key] = from[key] + (target[key] - from[key]) * t)
      const [x, y, turnX, turnY] = [at('x'), at('y'), at('turnX'), at('turnY')]
      element.style.transform =
        `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` +
        (turnX || turnY
          ? ` perspective(900px) rotateX(${turnX.toFixed(2)}deg) rotateY(${turnY.toFixed(2)}deg)`
          : '')
    },
    () => {
      const { x, y, turnX, turnY } = state.pose
      if (!x && !y && !turnX && !turnY) forget(element)
    },
  )
}
function forget(element: HTMLElement) {
  known.get(element)?.stop()
  known.delete(element)
  element.style.transform = ''
}

export const pull = (element: HTMLElement, to: Partial<Pose>) => move(element, to, 0.32, follow)
export const release = (element: HTMLElement | null) => element && move(element, REST, 0.6, spring)
/** Puts everything back at once. */
export const forgetAll = () => [...known.keys()].forEach(forget)
