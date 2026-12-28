import type { ChapterId } from './chapters'
import { onFrame } from './scroll-engine'
import { useStage } from '@/stores/stage'
import { chapterProgress, scrollState } from './scroll-state'

/**
 * Calls back in every frame in which the progress of a chapter, the screen size or the presence of 3D changed, with null when the
 * chapter is not pinned (short version without 3D or with less motion).
 */
export function chapterFrame(id: ChapterId, onProgress: (progress: number | null) => void) {
  let last: number | null | undefined
  let screen: object | undefined
  let wasLive: boolean | undefined
  return onFrame(() => {
    const pinned = scrollState.chapters.find((chapter) => chapter.id === id)?.pinned
    const progress = pinned ? chapterProgress(id) : null
    const { live } = useStage.getState()
    if (progress === last && scrollState.viewport === screen && live === wasLive) return
    wasLive = live
    last = progress
    screen = scrollState.viewport
    onProgress(progress)
  })
}
