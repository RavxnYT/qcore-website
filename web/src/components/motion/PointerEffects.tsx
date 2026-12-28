'use client'
import { useEffect, useRef } from 'react'
import { withMotion } from '@/lib/motion'
import { forgetAll, pull, release } from './follow'

const MAGNET = 10 // px, plan F10
const TILT = 10 // degrees, plan F14

/**
 * One listener for every pointer effect: crosshair, magnetic buttons, tilt cards, spotlight and reactive RGB.
 * Elements opt in with data-magnetic, data-tilt or data-spot. Mouse only, never with reduced motion.
 */
export function PointerEffects() {
  const crosshair = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    return withMotion(() => {
      const root = document.documentElement
      const cursor = crosshair.current
      if (!cursor) return
      let pulled: HTMLElement | null = null
      let tilted: HTMLElement | null = null

      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        root.dataset.crosshair = 'on'
        cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
        cursor.style.opacity = '1'
        root.style.setProperty('--rgb-shift', `${Math.round((event.clientX / innerWidth) * 360)}deg`)

        const target = event.target instanceof Element ? event.target : null
        // Fields, dialogs and text have their own cursor (BUG-020), and so does everything while text is selected.
        const control = target?.closest('a, button, label, [role=tab]')
        const selecting = event.buttons === 1 && !getSelection()?.isCollapsed
        const native =
          selecting ||
          !!target?.closest('input, textarea, select, dialog') ||
          (!control && !!target?.closest('p, li, dd, dt, td, th, h1, h2, h3'))
        root.toggleAttribute('data-selecting', selecting)
        cursor.dataset.state = native
          ? 'hidden'
          : target?.closest('a, button, label, [role=tab]')
            ? 'hover'
            : 'idle'
        if (native) cursor.style.opacity = '0'

        const magnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null
        if (pulled !== magnet) release(pulled)
        pulled = magnet
        if (magnet) {
          const box = magnet.getBoundingClientRect()
          const x = ((event.clientX - box.left) / box.width - 0.5) * 2
          const y = ((event.clientY - box.top) / box.height - 0.5) * 2
          pull(magnet, { x: x * MAGNET, y: y * MAGNET * 0.6 })
        }

        const card = target?.closest<HTMLElement>('[data-tilt]') ?? null
        if (tilted !== card) release(tilted)
        tilted = card
        if (card) {
          const box = card.getBoundingClientRect()
          const x = (event.clientX - box.left) / box.width - 0.5
          const y = (event.clientY - box.top) / box.height - 0.5
          pull(card, { turnX: -y * TILT * 2, turnY: x * TILT * 2 })
        }

        const spot = target?.closest<HTMLElement>('[data-spot]')
        if (spot) {
          const box = spot.getBoundingClientRect()
          spot.style.setProperty('--spot-x', `${event.clientX - box.left}px`)
          spot.style.setProperty('--spot-y', `${event.clientY - box.top}px`)
        }
      }
      const press = () => cursor.dataset.state !== 'hidden' && (cursor.dataset.state = 'press')
      const lift = () => cursor.dataset.state === 'press' && (cursor.dataset.state = 'idle')
      const leave = () => (cursor.style.opacity = '0')

      addEventListener('pointermove', move, { passive: true })
      addEventListener('pointerdown', press)
      addEventListener('pointerup', lift)
      root.addEventListener('pointerleave', leave)
      return () => {
        removeEventListener('pointermove', move)
        removeEventListener('pointerdown', press)
        removeEventListener('pointerup', lift)
        root.removeEventListener('pointerleave', leave)
        delete root.dataset.crosshair
        cursor.style.opacity = '0'
        forgetAll()
      }
    })
  }, [])

  return (
    <div
      ref={crosshair}
      aria-hidden
      className="crosshair pointer-events-none fixed top-0 left-0 z-(--z-cursor)"
    >
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
