'use client'
import { useEffect } from 'react'
import { bootStep } from '@/lib/boot'
import { applyMotion } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { useLighting } from '@/stores/lighting'

/** Loads the saved theme and lighting after hydration, and follows sunset while the page stays open. */
export function ClientBoot() {
  useEffect(() => {
    const { hydrate, tick } = useLighting.getState()
    hydrate()
    if (testMode().freeze) document.documentElement.dataset.freeze = 'true'
    bootStep('pageReady')
    document.documentElement.dataset.ready = 'true' // tests and screenshots wait for this
    const id = setInterval(tick, 30_000)
    const device = matchMedia('(prefers-reduced-motion: reduce)')
    device.addEventListener('change', applyMotion)
    return () => {
      clearInterval(id)
      device.removeEventListener('change', applyMotion)
    }
  }, [])
  return null
}
