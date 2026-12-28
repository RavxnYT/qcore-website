'use client'
import { useEffect } from 'react'
import { useStage } from '@/stores/stage'

/** Places the names of The Rig. A separate download that waits until there is a picture, so 3D starts sooner. */
export function RigMotion() {
  const hasPicture = useStage((state) => state.live || state.waiting || state.level === 'off')
  useEffect(() => {
    if (!hasPicture) return
    let stop = () => {}
    let cancelled = false
    void import('@/motion/rig-names').then(({ startRigNames }) => {
      const section = document.getElementById('c5')
      if (!cancelled && section) stop = startRigNames(section)
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [hasPicture])
  return null
}
