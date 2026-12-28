'use client'
import { useRef, type ReactNode } from 'react'
import { useScrollEffect } from '@/motion/use-scroll-effect'

const STAGGER = 0.08
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Lines marked data-draw draw themselves while scrolling through the block, one after the other (F15). */
export function DrawPaths({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  useScrollEffect(root, ({ onFrame }, element) => {
    const lines = [...element.querySelectorAll<SVGPathElement>('[data-draw]')]
    lines.forEach((line) => {
      line.setAttribute('pathLength', '1')
      line.style.strokeDasharray = '1'
    })
    let shown = -1
    // Far away nothing has to be calculated.
    let close = true
    const observer = new IntersectionObserver(([entry]) => (close = !!entry?.isIntersecting), {
      rootMargin: '30%',
    })
    observer.observe(element)
    const stop = onFrame((_, delta) => {
      if (!close) return
      // The lines of light from C7 have landed here, and that chapter moves them now (motion/bracket-lines.ts).
      if (element.closest('[data-lines]')) return void (shown = -1)
      const box = element.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight * 1.2) return
      // From "the top is 15% above the screen bottom" to "the block is centred".
      const target = clamp01((innerHeight * 0.85 - box.top) / (innerHeight * 0.35 + box.height / 2))
      const next = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-delta * 9))
      if (Math.abs(next - shown) < 0.0005) return
      shown = next
      const total = 1 + STAGGER * lines.length
      lines.forEach((line, i) => {
        const own = clamp01(shown * total - i * STAGGER)
        line.style.strokeDashoffset = String(1 - own)
      })
    })
    return () => {
      stop()
      observer.disconnect()
      lines.forEach((line) => line.removeAttribute('style'))
    }
  })
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  )
}
