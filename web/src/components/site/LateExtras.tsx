'use client'
import { useEffect, useState, type ComponentType } from 'react'
import { useStage } from '@/stores/stage'

/** Longest time to wait for 3D before the extras load anyway. */
const PATIENCE = 4000

/**
 * Crosshair, magnetic buttons and the Q menu. They are nice to have and only for a mouse, so they load after the
 * 3D has started, or as soon as it is clear that there will be none.
 */
export function LateExtras() {
  const [parts, setParts] = useState<ComponentType[]>([])
  useEffect(() => {
    if (!matchMedia('(any-pointer: fine)').matches) return
    let cancelled = false
    const load = () => {
      stop()
      void Promise.all([
        import('@/components/motion/PointerEffects'),
        import('@/components/hud/QuickWheel'),
      ]).then(([{ PointerEffects }, { QuickWheel }]) => {
        if (!cancelled) setParts([PointerEffects, QuickWheel])
      })
    }
    const timer = setTimeout(load, PATIENCE)
    const unsubscribe = useStage.subscribe(
      (state) => state.live || state.level === 'off',
      (known) => known && load(),
      { fireImmediately: false },
    )
    const stop = () => {
      clearTimeout(timer)
      unsubscribe()
    }
    const { live, level } = useStage.getState()
    if (live || level === 'off') load()
    return () => {
      cancelled = true
      stop()
    }
  }, [])
  useEffect(() => {
    // Tests wait for this before they use the mouse or the Q key.
    if (parts.length) document.documentElement.dataset.extras = 'ready'
  }, [parts])
  return parts.map((Part, i) => <Part key={i} />)
}
