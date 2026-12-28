import type { ActiveQuality } from '../quality'

/** Every chapter scene gets functions, not values, so reading them never causes a React update. */
export type SceneProps = {
  progress: () => number
  velocity: () => number
  quality: ActiveQuality
}
