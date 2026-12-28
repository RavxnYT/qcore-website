'use client'
import { useEffect, useState } from 'react'
import { endBoot } from '@/lib/boot'
import { lessMotion, onMotionChange } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { useStage } from '@/stores/stage'
import { pickQuality } from './quality'
import { canDraw, StageGuard } from './StageGuard'

type StageComponent = typeof import('./Stage').default
/**
 * The loading drawing ends 1.8 seconds after the page opened at the latest. If there is no 3D by then, the still
 * pictures take its place, so they start to load a little earlier (BUG-025).
 */
const STILLS_AFTER = 1500

/** Decides the quality level after the page is usable, then loads the 3D engine only if it will be used. */
export function StageHost() {
  const level = useStage((state) => state.level)
  const [Stage, setStage] = useState<StageComponent | null>(null)
  const wanted = level !== null && level !== 'off'

  useEffect(() => {
    if (!wanted) return
    let cancelled = false
    import('./Stage').then(
      (loaded) => !cancelled && setStage(() => loaded.default),
      () => !cancelled && useStage.getState().fail(),
    )
    return () => {
      cancelled = true
    }
  }, [wanted])

  useEffect(() => {
    if (level === 'off') return
    const timer = setTimeout(() => {
      if (!useStage.getState().live) useStage.setState({ waiting: true })
    }, STILLS_AFTER - performance.now())
    return () => clearTimeout(timer)
  }, [level])

  useEffect(() => {
    // Checked first, so that neither a saved choice nor a test address can start 3D where it cannot run.
    if (!canDraw()) return useStage.getState().fail()
    let cancelled = false
    const forced = testMode().quality
    if (forced) {
      useStage.getState().force(forced, true)
      return
    }
    let started = false
    const start = () => {
      if (started) return
      started = true
      void import('./detect')
        .then(({ readDevice }) => readDevice())
        .then((device) => !cancelled && useStage.getState().setDetected(pickQuality(device)))
        .catch(() => !cancelled && useStage.getState().fail())
    }
    // Both wishes can change while the page is open.
    const { connection } = navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }
    const check = () => {
      const blocked = lessMotion() ? 'motion' : connection?.saveData ? 'data' : null
      useStage.getState().setBlocked(blocked)
      detectIfNeeded()
    }
    // Safari has no requestIdleCallback.
    const canIdle = 'requestIdleCallback' in window
    let waiting = 0
    const whenIdle = (task: () => void) => {
      waiting = canIdle ? requestIdleCallback(task, { timeout: 1500 }) : window.setTimeout(task, 300)
    }
    // Visitors who switched 3D off do not download anything for it.
    const detectIfNeeded = () => {
      const { blocked, choice } = useStage.getState()
      if (!blocked && choice !== 'off') whenIdle(start)
    }
    check()
    const stopChoice = useStage.subscribe((state) => state.choice, detectIfNeeded)
    const stopMotion = onMotionChange(check)
    connection?.addEventListener?.('change', check)
    return () => {
      cancelled = true
      stopMotion()
      stopChoice()
      connection?.removeEventListener?.('change', check)
      if (canIdle) cancelIdleCallback(waiting)
      else clearTimeout(waiting)
    }
  }, [])

  useEffect(() => {
    if (!level) return
    document.documentElement.dataset.quality = level
    // Nothing to wait for on this device.
    if (level === 'off') endBoot()
  }, [level])

  return (
    // As high as the screen without the address bar of a phone. That bar comes and goes while scrolling, and a canvas
    // that follows it is resized in the middle of the movement and no longer fits to the page.
    <div id="stage" aria-hidden className="pointer-events-none fixed top-0 left-0 -z-10 h-lvh w-full">
      <i data-bar className="invisible absolute h-(--bar-room)" />
      {Stage && level && level !== 'off' && (
        <StageGuard>
          <Stage quality={level} />
        </StageGuard>
      )}
    </div>
  )
}
