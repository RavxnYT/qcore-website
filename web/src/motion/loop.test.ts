import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { animate, easeIn, easeOut, everyFrame, linear } from './loop'

describe('the one clock', () => {
  let next: FrameRequestCallback | null = null
  const frame = (now: number) => {
    const run = next
    next = null
    run?.(now)
  }
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => ((next = run), 1))
    vi.stubGlobal('cancelAnimationFrame', () => (next = null))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('moves animations before the canvas is drawn, and rests when nothing is left', () => {
    const order: string[] = []
    const stopClock = everyFrame(() => order.push('draw'))
    animate(
      { from: 0, to: 1, seconds: 0.1, ease: linear },
      (value) => order.push(value.toFixed(1)),
      () => order.push('done'),
    )
    frame(1000)
    frame(1050)
    frame(1100)
    frame(1150)
    expect(order).toEqual(['0.0', 'draw', '0.5', 'draw', '1.0', 'done', 'draw', 'draw'])
    stopClock()
    expect(next).toBeNull()
  })

  it('can be stopped in the middle and then never reports the end', () => {
    const done = vi.fn()
    const values: number[] = []
    const stop = animate({ from: 0, to: 10, seconds: 1, ease: linear }, (value) => values.push(value), done)
    frame(0)
    frame(500)
    stop()
    frame(1000)
    expect(values).toEqual([0, 5])
    expect(done).not.toHaveBeenCalled()
  })

  it('always arrives exactly, however late the last picture is', () => {
    const values: number[] = []
    animate(
      { from: 1, to: 0, seconds: 0.4, ease: easeOut },
      (value) => values.push(value),
      () => {},
    )
    frame(0)
    frame(9000)
    expect(values.at(-1)).toBe(0)
    expect([easeIn(0), easeIn(1), easeOut(0), easeOut(1)]).toEqual([0, 1, 0, 1])
  })
})
