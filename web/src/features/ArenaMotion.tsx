'use client'
import { useEffect } from 'react'
import { useStage } from '@/stores/stage'

/** Moves the games of C6. A separate download that waits until there is a picture, so 3D starts sooner. */
export function ArenaMotion() {
  const hasPicture = useStage((state) => state.live || state.waiting || state.level === 'off')
  useEffect(() => {
    if (!hasPicture) return
    let stop = () => {}
    let cancelled = false
    void import('@/motion/arena').then(({ startArena }) => {
      const section = document.getElementById('c6')
      if (!cancelled && section) stop = startArena(section)
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [hasPicture])
  return null
}
