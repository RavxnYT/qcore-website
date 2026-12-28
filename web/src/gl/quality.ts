export const QUALITY_LEVELS = ['high', 'medium', 'low', 'off'] as const
export type QualityLevel = (typeof QUALITY_LEVELS)[number]
export type QualityChoice = 'auto' | 'high' | 'low' | 'off'
export type ActiveQuality = Exclude<QualityLevel, 'off'>

export const QUALITY_SETTINGS: Record<
  ActiveQuality,
  { dpr: number; antialias: boolean; post: 'full' | 'bloom' | 'none'; octaves: number }
> = {
  high: { dpr: 2, antialias: true, post: 'full', octaves: 4 },
  medium: { dpr: 1.5, antialias: true, post: 'bloom', octaves: 3 },
  low: { dpr: 1.25, antialias: true, post: 'none', octaves: 2 },
}

/** Dots in the particle scenes (plan 16.1). */
export const PARTICLES: Record<ActiveQuality, number> = { high: 120_000, medium: 40_000, low: 12_000 }

export type Device = {
  tier: number // 0 to 3 from detect-gpu
  known: boolean // false when the graphics chip is not in the benchmark list
  integrated: boolean // graphics inside the processor, as in most laptops
  software: boolean // drawing on the processor, without a graphics chip
  coarse: boolean
  memory: number | undefined
  cores: number
  saveData: boolean
  reducedMotion: boolean
}

export function pickQuality(device: Device): QualityLevel {
  if (device.reducedMotion || device.saveData || device.software || device.tier === 0) return 'off'
  if (device.memory !== undefined && device.memory < 4) return 'low'
  if (device.coarse) return device.tier >= 3 ? 'medium' : 'low'
  // An unknown chip on a computer is usually newer than the list, so start in the middle and let the monitor decide.
  if (!device.known) return device.cores >= 8 ? 'medium' : 'low'
  return device.tier >= 3 && !device.integrated ? 'high' : device.tier >= 2 ? 'medium' : 'low'
}

/**
 * Watches the frame rate while something is being drawn. When the average stays under the limit
 * for two seconds it asks for one level less. It never goes back up during a visit (plan 16.1).
 */
export class FrameMonitor {
  private time = 0
  private frames = 0
  private skip = 1.5
  private gapBefore = false
  constructor(private limit: number) {}

  /** Call after anything that makes a few slow frames normal, such as loading a scene. */
  settle(seconds = 1.5) {
    this.time = 0
    this.frames = 0
    this.skip = seconds
  }
  /** Returns the average frame rate when it was too low, otherwise null. */
  frame(delta: number) {
    // One very long gap is a computer that slept. Several in a row are frames that really take that long.
    const gap = delta > 5
    if (gap && !this.gapBefore) {
      this.gapBefore = true
      this.settle()
      return null
    }
    this.gapBefore = gap
    if (this.skip > 0) {
      this.skip -= delta
      return null
    }
    this.time += delta
    this.frames++
    if (this.time < 2) return null
    const fps = this.frames / this.time
    this.time = 0
    this.frames = 0
    return fps < this.limit ? fps : null
  }
}

/** The next level down. Low turns off completely only when it is really struggling. */
export const lowerQuality = (level: ActiveQuality, fps: number): QualityLevel =>
  level === 'high' ? 'medium' : level === 'medium' ? 'low' : fps < 18 ? 'off' : 'low'
