import { describe, expect, it } from 'vitest'
import { FrameMonitor, lowerQuality, pickQuality, type Device } from './quality'

const pc: Device = {
  tier: 3,
  known: true,
  integrated: false,
  software: false,
  coarse: false,
  memory: 8,
  cores: 12,
  saveData: false,
  reducedMotion: false,
}

describe('choosing a quality level', () => {
  it.each([
    ['gaming PC', {}, 'high'],
    ['laptop', { tier: 2 }, 'medium'],
    ['fast laptop without its own graphics card', { integrated: true }, 'medium'],
    ['old laptop', { tier: 1 }, 'low'],
    ['brand new graphics card', { tier: 1, known: false }, 'medium'],
    ['good phone', { coarse: true }, 'medium'],
    ['mid-range phone', { coarse: true, tier: 2 }, 'low'],
    ['little memory', { memory: 2 }, 'low'],
    ['data saver', { saveData: true }, 'off'],
    ['reduced motion', { reducedMotion: true }, 'off'],
    ['no graphics chip', { software: true }, 'off'],
    ['no WebGL', { tier: 0 }, 'off'],
  ] as Array<[string, Partial<Device>, string]>)('%s', (_, device, expected) => {
    expect(pickQuality({ ...pc, ...device })).toBe(expected)
  })
})

describe('frame monitor', () => {
  const run = (monitor: FrameMonitor, fps: number, seconds: number) => {
    for (let i = 0; i < fps * seconds; i++) {
      const result = monitor.frame(1 / fps)
      if (result !== null) return result
    }
    return null
  }
  it('reports slow drawing only after two full seconds', () => {
    expect(run(new FrameMonitor(45), 60, 10)).toBeNull()
    expect(run(new FrameMonitor(45), 30, 3)).toBeNull()
    expect(run(new FrameMonitor(45), 30, 4)).toBeCloseTo(30, 0)
  })
  it('ignores loading and a hidden tab', () => {
    const monitor = new FrameMonitor(45)
    run(monitor, 30, 3)
    expect(monitor.frame(20)).toBeNull()
    expect(run(monitor, 30, 3)).toBeNull()
  })
  it('knows a computer that slept from one that is far too slow', () => {
    const slept = new FrameMonitor(45)
    run(slept, 60, 3)
    expect(slept.frame(3600)).toBeNull()
    expect(run(slept, 60, 6)).toBeNull()
    const slow = new FrameMonitor(45)
    expect(Array.from({ length: 5 }, () => slow.frame(6)).some((fps) => fps !== null)).toBe(true)
  })
  it('also reacts when a single frame takes over a second', () => {
    const monitor = new FrameMonitor(45)
    const results = Array.from({ length: 6 }, () => monitor.frame(1.4))
    expect(results.some((fps) => fps !== null && fps < 1)).toBe(true)
  })
  it('steps down one level at a time', () => {
    expect([
      lowerQuality('high', 5),
      lowerQuality('medium', 5),
      lowerQuality('low', 22),
      lowerQuality('low', 9),
    ]).toEqual(['medium', 'low', 'low', 'off'])
  })
})
