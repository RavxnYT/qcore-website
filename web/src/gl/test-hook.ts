import type { RootState } from '@react-three/fiber'
import { TEST_MODE_ALLOWED } from '@/lib/test-mode'
import { rigPoints } from '@/motion/rig-points'
import { chapterProgress, scrollState } from '@/motion/scroll-state'
import { useStage } from '@/stores/stage'
import { expectedScenes, mountedScenes, preparedScenes } from './scene-registry'
import { holdForTest } from './transitions/director'
import { shared } from './uniforms'
import { isWarmingUp } from './warm-up'

/** window.__qcore: numbers for automatic tests and for the reviewer. Missing in a real production build. */
export function installTestHook({ gl }: Pick<RootState, 'gl'>) {
  if (!TEST_MODE_ALLOWED) return
  gl.info.autoReset = false
  let last = { calls: 0, triangles: 0 }
  const reset = () => {
    last = { calls: gl.info.render.calls, triangles: gl.info.render.triangles }
    gl.info.reset()
  }
  const hook = {
    level: () => useStage.getState().level,
    unlock: () => useStage.setState({ locked: false }),
    memory: () => ({ ...gl.info.memory, programs: gl.info.programs?.length ?? 0 }),
    /** How many graphics programs were ever built. Building one while scrolling makes the page freeze. */
    programsBuilt: () => Math.max(0, ...(gl.info.programs ?? []).map(({ id }) => id)),
    /** Draw calls and triangles since the last call to frameStart(). */
    frameStart: reset,
    frameCost: () => (reset(), last),
    /** prepared: every object of the scene was drawn once, so nothing is added to the memory any more. Empty while any
     * preparation is running, because the lounge prepares its rooms on its own. */
    scenes: () => ({
      mounted: [...mountedScenes].sort(),
      expected: expectedScenes().sort(),
      prepared: isWarmingUp() ? [] : [...preparedScenes].sort(),
    }),
    scroll: () => ({
      y: scrollState.y,
      velocity: scrollState.velocity,
      chapters: scrollState.chapters.map(({ id }) => ({ id, progress: chapterProgress(id) })),
    }),
    /** Ends of the name lines of The Rig, in pixels. */
    rigPoints: () => rigPoints.at,
    drawnScroll: () => shared.uScroll.value * scrollState.viewport.height,
    transition: () => shared.uTransition.value.toArray(),
    hold: holdForTest,
    loseContext: () => gl.getContext().getExtension('WEBGL_lose_context')?.loseContext(),
  }
  Object.assign(window, { __qcore: hook })
}
export type QcoreTestHook = { [key: string]: (...args: never[]) => unknown }
