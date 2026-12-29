'use client'
import { useEffect } from 'react'
import { bootStep } from '@/lib/boot'
import { applyMotion } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { useLighting } from '@/stores/lighting'

/** Loads the saved lighting after hydration. */
export function ClientBoot() {
  useEffect(() => {
    useLighting.getState().hydrate()
    if (testMode().freeze) document.documentElement.dataset.freeze = 'true'
    bootStep('pageReady')
    document.documentElement.dataset.ready = 'true' // tests and screenshots wait for this
    const device = matchMedia('(prefers-reduced-motion: reduce)')
    device.addEventListener('change', applyMotion)
    return () => device.removeEventListener('change', applyMotion)
  }, [])
  return null
}
