'use client'
import { useEffect } from 'react'
import { useStage } from '@/stores/stage'

/**
 * Starts the stacking motion of C4. It is a separate download, and visitors without 3D never load it. It waits for
 * the first picture, so that 3D starts sooner, except when the address leads to one of the cards.
 */
export function BranchCardsMotion() {
  const moving = useStage(
    ({ level, live, waiting }) =>
      !!level && level !== 'off' && (live || waiting || location.hash.startsWith('#branch-')),
  )
  useEffect(() => {
    if (!moving) return
    let stop = () => {}
    let cancelled = false
    void import('@/motion/branch-cards').then(({ startBranchCards }) => {
      const section = document.getElementById('c4')
      if (!cancelled && section) stop = startBranchCards(section)
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [moving])
  return null
}
