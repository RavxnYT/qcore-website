import type { ChapterId } from '@/motion/chapters'
import { useStage } from '@/stores/stage'

/**
 * Which 3D scene is needed by which chapters. The lounge (c2) is also needed by c1, because the monitor shows it.
 * Chapters without a scene show only the background.
 */
export const SCENE_FOR: Array<{ id: ChapterId; chapters: ChapterId[] }> = [
  { id: 'c2', chapters: ['c1', 'c2'] },
  { id: 'c1', chapters: ['c1'] },
  { id: 'c3', chapters: ['c3'] },
  { id: 'c4', chapters: ['c4'] },
  { id: 'c5', chapters: ['c5'] },
  { id: 'c6', chapters: ['c6'] },
  // Its lines of light become the bracket of the tournament chapter.
  { id: 'c7', chapters: ['c7', 'c8'] },
  { id: 'c8', chapters: ['c8'] },
  { id: 'c11', chapters: ['c11'] },
]
export const scenesFor = (near: ChapterId[]) =>
  SCENE_FOR.filter(({ chapters }) => chapters.some((id) => near.includes(id))).map(({ id }) => id)

/** Scenes that are on the canvas right now. */
export const mountedScenes = new Set<ChapterId>()
export const expectedScenes = () => scenesFor(useStage.getState().near)
export const scenesReady = () => expectedScenes().every((id) => mountedScenes.has(id))

/** Scenes whose materials are ready. Drawing one earlier would make the page freeze until they are. */
export const preparedScenes = new Set<ChapterId>()
