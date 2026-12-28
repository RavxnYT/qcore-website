'use client'
import { useEffect, useRef, type RefObject } from 'react'
import type { ChapterId } from './chapters'

/** chapterFrame for React components: page elements that move together with a 3D scene. */
export function useChapterFrame(
  id: ChapterId,
  root: RefObject<HTMLElement | null>,
  onProgress: (progress: number | null, root: HTMLElement) => void,
) {
  const latest = useRef(onProgress)
  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    void import('./engine').then(({ chapterFrame }) => {
      if (cancelled) return
      stop = chapterFrame(id, (progress) => {
        if (root.current) latest.current(progress, root.current)
      })
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [id, root])
}
