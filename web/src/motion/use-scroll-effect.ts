'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { withMotion } from '@/lib/motion'

type Engine = typeof import('./engine')
type Setup = (engine: Engine, root: HTMLElement) => () => void

/**
 * Runs a scroll animation after the page is usable. The scroll engine is a separate download, so it never delays
 * the first screen. Skipped completely with less motion.
 */
export function useScrollEffect(root: RefObject<HTMLElement | null>, setup: Setup) {
  const latest = useRef(setup)
  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    void import('./engine').then((engine) => {
      const element = root.current
      if (!cancelled && element) stop = withMotion(() => latest.current(engine, element))
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [root])
}
