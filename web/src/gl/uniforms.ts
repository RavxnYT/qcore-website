import { Color, Vector2, Vector3, Vector4 } from 'three'

/**
 * One set of values shared by every shader (plan 14). They are written once per frame in FrameDriver,
 * and each material holds a reference to the same objects.
 */
export const shared = {
  uTime: { value: 0 },
  /** Canvas size in CSS pixels. */
  uResolution: { value: new Vector2(1, 1) },
  uPixelRatio: { value: 1 },
  /** -1 to 1, y up, smoothed. */
  uPointer: { value: new Vector2(0, 0) },
  /** Scroll position in screen heights. */
  uScroll: { value: 0 },
  uVelocity: { value: 0 },
  uAccent: { value: new Color('#38fc38') },
  /** 0 night, 1 day. */
  uTheme: { value: 0 },
  uOctaves: { value: 3 },
  /** RGB mode: 0 static, 1 breathing, 2 wave, 3 reactive. */
  uMode: { value: 0 },
  /** Page background of the current chapter, already blended. */
  uBackground: { value: new Color('#060a07') },
  /** 0 esports light, 1 billiards lamp. */
  uMood: { value: 0 },
  /** Strength of the light in the page background. */
  uGlow: { value: 1 },
  /** Page change: x = style (0 none, 1 wipe, 2 portal, 3 glitch), y = hidden share 0 to 1, z = 1 covering or -1 revealing. */
  uTransition: { value: new Vector3(0, 0, 1) },
  /** Part of the view that something covers completely: left, bottom, right, top in CSS pixels. Not drawn below it. */
  uHole: { value: new Vector4() },
}
/** Scenes that currently fill the whole view. The page background behind them is not drawn then. */
export const coversView = new Set<string>()
export type SharedUniforms = typeof shared

export const pick = <K extends keyof SharedUniforms>(...keys: K[]) =>
  Object.fromEntries(keys.map((key) => [key, shared[key]])) as Pick<SharedUniforms, K>
