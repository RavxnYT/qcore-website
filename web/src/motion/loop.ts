/**
 * The one clock of the site. Everything that moves runs in here, once per picture of the browser and always in the
 * same order: animations first, then scrolling and the canvas, so that the page and its 3D picture never differ.
 * It is this small on purpose, because every visitor downloads it before the first picture.
 */
type Step = (now: number) => void
const animations = new Set<Step>()
const clocks = new Set<Step>()
let request = 0

function run(now: number) {
  request = requestAnimationFrame(run)
  for (const step of animations) step(now)
  for (const step of clocks) step(now)
}
function add(list: Set<Step>, step: Step) {
  list.add(step)
  request ||= requestAnimationFrame(run)
  return () => {
    list.delete(step)
    if (animations.size + clocks.size > 0) return
    cancelAnimationFrame(request)
    request = 0
  }
}
/** Runs in every picture. Returns a function that stops it. */
export const everyFrame = (step: Step) => add(clocks, step)

type Ease = (t: number) => number
export const easeIn: Ease = (t) => t ** 3
export const easeOut: Ease = (t) => 1 - (1 - t) ** 3
export const linear: Ease = (t) => t

/** Moves a number. Returns a function that stops it where it is. */
export function animate(
  { from, to, seconds, ease }: { from: number; to: number; seconds: number; ease: Ease },
  onStep: (value: number) => void,
  onDone: () => void,
) {
  let start: number | undefined
  const stop = add(animations, (now) => {
    start ??= now
    const t = Math.min(1, (now - start) / 1000 / seconds)
    onStep(from + (to - from) * ease(t))
    if (t < 1) return
    stop()
    onDone()
  })
  return stop
}
