/**
 * Everything that moves in C1, as pure functions of the scroll progress (plan C1).
 * Metres. The desk top is y = 0, the screen looks toward +z.
 */
export const FOV = 35
export const SCREEN = { width: 0.82, height: 0.352, x: 0, y: 0.318, z: -0.12 }
/** From here on the screen covers the whole view, and the picture behind the glass takes over. */
export const SWITCH = 0.85

const HALF = Math.tan(((FOV / 2) * Math.PI) / 180)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smoothstep = (from: number, to: number, v: number) => {
  const t = clamp01((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** 0 = the logo floats, 1 = every particle is inside the screen. */
export const pull = (p: number) => clamp01((p - 0.03) / 0.36)
/** 0 = screen in standby, 1 = it shows the lounge. */
export const screenOn = (p: number) => smoothstep(0.1, 0.32, p)
/** 0 = the picture sits on the monitor, 1 = it lies exactly over the view. */
export const pictureFit = (p: number) => smoothstep(0.5, SWITCH - 0.03, p)

/** Distance at which the screen just covers the whole view, whatever the shape of the window. */
export const coverDistance = (aspect: number) =>
  Math.min(SCREEN.height / (2 * HALF), SCREEN.width / (2 * HALF * aspect))
/** First view: the monitor is a little wider than a phone, and about half of a computer screen. */
export const startDistance = (aspect: number) => Math.max(1.7, SCREEN.width / (1.12 * aspect * 2 * HALF))

export function deskCamera(p: number, aspect: number) {
  const dive = smoothstep(0.16, SWITCH, p)
  const from = Math.log(startDistance(aspect))
  const to = Math.log(coverDistance(aspect) * 0.86)
  // Steps of equal ratio feel like constant speed when moving toward something.
  const distance = Math.exp(from + (to - from) * dive)
  const orbit = 1 - smoothstep(0.02, 0.62, p)
  const yaw = -0.36 * orbit
  const pitch = 0.17 * orbit
  return {
    position: [
      SCREEN.x + distance * Math.sin(yaw) * Math.cos(pitch),
      SCREEN.y + distance * Math.sin(pitch),
      SCREEN.z + distance * Math.cos(yaw) * Math.cos(pitch),
    ] as const,
    target: [SCREEN.x, SCREEN.y, SCREEN.z] as const,
    /** Share of the sideways shift that places the monitor beside the text. */
    shift: 1 - smoothstep(0.08, 0.6, p),
    distance,
  }
}
