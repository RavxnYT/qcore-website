import { describe, expect, it } from 'vitest'
import {
  calmWheel,
  glideEase,
  GLIDE_LIMIT,
  glideSeconds,
  LONGEST_LEAD,
  SOFTNESS,
  steadyStep,
  TOP_SPEED,
} from './calm'

const SCREEN = 900
/** Plays wheel movements ({ at: seconds, delta }) and returns the top speed in screens per second and the way. */
function play(events: Array<{ at: number; delta: number }>, fps = 60, seconds = 6) {
  let [y, target, top] = [0, 0, 0]
  const waiting = [...events]
  for (let frame = 1; frame <= seconds * fps; frame++) {
    while (waiting[0] && waiting[0].at <= frame / fps)
      target += calmWheel(waiting.shift()!.delta, target - y, SCREEN)
    const next = y + (target - y) * (1 - Math.exp(-SOFTNESS * 60 * steadyStep(1 / fps)))
    top = Math.max(top, (Math.abs(next - y) * fps) / SCREEN)
    y = next
  }
  return { top, way: y }
}
const notches = (count: number, every: number, delta = 100) =>
  Array.from({ length: count }, (_, i) => ({ at: i * every, delta }))

describe('calm scrolling', () => {
  it('leaves normal scrolling alone: every notch counts fully', () => {
    expect(play(notches(10, 0.25)).way).toBeCloseTo(1000, 0)
    expect(play(notches(25, 0.09)).way).toBeCloseTo(2500, 0)
  })
  it('never goes faster than the limit, however the wheel is spun', () => {
    for (const events of [
      notches(20, 0),
      notches(60, 0.01, 120),
      notches(400, 0.004, 30),
      notches(3, 0, 3000),
      notches(100, 0.02, 400),
    ])
      for (const fps of [30, 60, 144]) expect(play(events, fps).top).toBeLessThanOrEqual(TOP_SPEED + 0.001)
  })
  it('stops soon after the hand stops', () => {
    const spin = notches(60, 0.01, 120)
    const stopped = play(spin, 60, 0.6).way
    expect(play(spin).way - stopped).toBeLessThan(LONGEST_LEAD * SCREEN + 1)
  })
  it('turns around at once', () => {
    expect(200 + calmWheel(-100, 200, SCREEN)).toBe(-100)
  })
  it('gives a mirror image upwards', () => {
    expect(calmWheel(-500, 0, SCREEN)).toBe(-calmWheel(500, 0, SCREEN))
  })
  it('covers the same way at every frame rate', () => {
    expect(play(notches(12, 0.1), 30).way).toBeCloseTo(play(notches(12, 0.1), 144).way, 0)
  })
})

it('links glide without racing', () => {
  for (const screens of [0.2, 1, GLIDE_LIMIT]) {
    const seconds = glideSeconds(screens)
    let top = 0
    for (let t = 0; t < 1; t += 0.01)
      top = Math.max(top, ((glideEase(t + 0.01) - glideEase(t)) * screens) / (0.01 * seconds))
    expect(top).toBeLessThan(TOP_SPEED + 0.1)
  }
  expect([glideEase(0), glideEase(1)]).toEqual([0, 1])
})
